"""Build a certutil trust plan from Mozilla certdata.txt files.

usage: python3 build_trust.py NEW_CERTDATA OLD_CERTDATA [MORE_OLD_CERTDATA ...] OUTDIR
  NEW_CERTDATA  today's certdata.txt from NSS
  OLD_CERTDATA  certdata.txt of the NSS version on the phone (its built-in roots);
                on a repeat run, also pass the NEW_CERTDATA of every earlier run, so
                roots an earlier run trusted are distrusted if Mozilla dropped them
Writes OUTDIR/pem/<hash>.pem and OUTDIR/plan.tsv (pem file, trust, label, reason).
Policy:
  - roots Mozilla trusts today for websites, without a distrust-after date -> "C,,"
    (plus "C" in the email slot where Mozilla trusts the root for email)
  - every other root that an OLD_CERTDATA trusted -> empty slots, which
    apply_plan.sh turns into "p" (explicitly distrusted)
  The phone's old NSS cannot enforce a distrust-after date, so those roots are dropped.
"""
import base64, hashlib, os, re, sys
from collections import Counter


def parse(path):
    objs, cur, octal = [], None, None
    for line in open(path, encoding="utf-8", errors="surrogateescape"):
        line = line.rstrip("\n")
        if octal is not None:
            if line == "END":
                cur[octal[0]] = bytes(octal[1]); octal = None
            else:
                octal[1].extend(int(x, 8) for x in re.findall(r"\\([0-7]{3})", line))
            continue
        if line.startswith("CKA_CLASS "):
            cur = {"CKA_CLASS": line.split()[2]}; objs.append(cur); continue
        if cur is None or not line.startswith("CKA_"):
            continue
        parts = line.split(" ", 2)
        if len(parts) >= 2 and parts[1] == "MULTILINE_OCTAL":
            octal = (parts[0], bytearray())
        elif len(parts) == 3:
            cur[parts[0]] = parts[2]
    certs = {}
    trust = {}
    for o in objs:
        if o["CKA_CLASS"] == "CKO_CERTIFICATE" and "CKA_VALUE" in o:
            certs[hashlib.sha1(o["CKA_VALUE"]).digest()] = o
        elif o["CKA_CLASS"] == "CKO_NSS_TRUST" and "CKA_CERT_SHA1_HASH" in o:
            trust[o["CKA_CERT_SHA1_HASH"]] = o
    return certs, trust


def has_distrust_after(cert, key):
    v = cert.get(key)
    return isinstance(v, bytes)  # CK_FALSE is a string; a date is octal bytes


def label_of(cert):
    # certdata writes some non-ASCII bytes as \xNN escapes; turn them back into UTF-8
    raw = cert.get("CKA_LABEL", "?").strip('"').encode("utf-8", "surrogateescape")
    raw = re.sub(rb"\\x([0-9a-fA-F]{2})", lambda m: bytes([int(m.group(1), 16)]), raw)
    return raw.decode("utf-8", "replace")


def trusted(trust, attr):
    return trust.get(attr) == "CKT_NSS_TRUSTED_DELEGATOR"


if len(sys.argv) < 4:
    sys.exit(__doc__)
new_c, new_t = parse(sys.argv[1])
olds = [parse(p) for p in sys.argv[2:-1]]
out = sys.argv[-1]
for name, (c, t) in zip(sys.argv[1:-1], [(new_c, new_t)] + olds):
    if not c or not t:
        sys.exit(f"no certificates parsed from {name}: is the download complete?")
old_c = {}
for c, _ in olds:
    old_c.update(c)
os.makedirs(os.path.join(out, "pem"), exist_ok=True)

plan = []
for sha1 in sorted(set(new_c) | set(old_c)):
    cert = new_c.get(sha1) or old_c[sha1]
    nt = new_t.get(sha1, {})
    label = label_of(cert)
    web_now = trusted(nt, "CKA_TRUST_SERVER_AUTH")
    mail_now = trusted(nt, "CKA_TRUST_EMAIL_PROTECTION")
    web_cut = has_distrust_after(new_c.get(sha1, {}), "CKA_NSS_SERVER_DISTRUST_AFTER")
    mail_cut = has_distrust_after(new_c.get(sha1, {}), "CKA_NSS_EMAIL_DISTRUST_AFTER")
    web_old = any(trusted(t.get(sha1, {}), "CKA_TRUST_SERVER_AUTH") for _, t in olds)
    mail_old = any(trusted(t.get(sha1, {}), "CKA_TRUST_EMAIL_PROTECTION") for _, t in olds)
    ssl = "C" if web_now and not web_cut else ""
    mail = "C" if mail_now and not mail_cut else ""
    if ssl:
        reason = "current-web-root"
    elif web_now and web_cut:
        reason = "dropped-distrust-after"
    elif web_old or mail_old:
        reason = "dropped-no-longer-trusted"
    else:
        continue  # not trusted before, not trusted for web now: nothing to do
    fn = os.path.join(out, "pem", hashlib.sha256(cert["CKA_VALUE"]).hexdigest()[:16] + ".pem")
    b64 = base64.encodebytes(cert["CKA_VALUE"]).decode().replace("\n", "")
    with open(fn, "w") as f:
        f.write("-----BEGIN CERTIFICATE-----\n")
        f.write("\n".join(b64[i:i + 64] for i in range(0, len(b64), 64)))
        f.write("\n-----END CERTIFICATE-----\n")
    plan.append((fn, f"{ssl},{mail},", label, reason))

with open(os.path.join(out, "plan.tsv"), "w") as f:
    for row in plan:
        f.write("\t".join(row) + "\n")
print(Counter(r[3] for r in plan))
