Game.registerMod('offset test', { init: () => {Game.registerHook('click', () => {
    if (Game.drawT%3 === 0) l('bigCookie').style.backgroundColor = '#ff0000';
    else if (Game.drawT%3 === 1) l('bigCookie').style.backgroundColor = '#00ff00';
    else l('bigCookie').style.backgroundColor = '#0000ff';
    Game.setTimeout(() => {
        l('bigCookie').style.backgroundColor = '';
    }, 50);
})}, save: () => {}, load: () => {} });