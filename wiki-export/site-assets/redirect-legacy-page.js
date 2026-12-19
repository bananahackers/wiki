const regex = /^\/(?:[a-z]{2}\/)?([^\/]+)\/([^\/]+)\/?$/;
const pathname = window.location.pathname;
const match = pathname.match(regex);

if (match) {
    const category = match[1].toLowerCase();
    const page = match[2].toLowerCase();

    if (category === 'devices') {
        switch (page) {
            case 'nokia-8110-4g':
            case 'nokia-argon':
                window.location.href = 'https://wiki.bananahackers.net/devices/nokia/argon';
                break;
            case 'nokia-2720-flip':
            case 'nokia-beatles':
                window.location.href = 'https://wiki.bananahackers.net/devices/nokia/beatles';
                break;
            case 'nokia-800-tough':
            case 'nokia-coconut':
                window.location.href = 'https://wiki.bananahackers.net/devices/nokia/coconut';
                break;
            case 'nokia-6300-4g':
            case 'nokia-leo':
                window.location.href = 'https://wiki.bananahackers.net/devices/nokia/leo';
                break;
            case 'nokia-8000-4g':
            case 'nokia-sparkler':
                window.location.href = 'https://wiki.bananahackers.net/devices/nokia/sparkler';
                break;
            case 'nokia-2760-flip':
                window.location.href = 'https://wiki.bananahackers.net/devices/nokia/weeknd-tracfone';
                break;
            case 'nokia-2780-flip':
            case 'nokia-weeknd':
                window.location.href = 'https://wiki.bananahackers.net/devices/nokia/weeknd';
                break;
            case 'alcatel-4043s':
                window.location.href = 'https://wiki.bananahackers.net/devices/tcl/alcatel-4043s';
                break;
            case 'alcatel-4044':
                window.location.href = 'https://wiki.bananahackers.net/devices/tcl/alcatel-4044';
                break;
            case 'alcatel-4052':
                window.location.href = 'https://wiki.bananahackers.net/devices/tcl/alcatel-4052';
                break;
            case 'alcatel-a406dl':
                window.location.href = 'https://wiki.bananahackers.net/devices/tcl/alcatel-a406dl';
                break;
        }
    }
}