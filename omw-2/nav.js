let _goToEvent = null;
let _setDark = null;

export const registerGoToEvent = (fn) => { _goToEvent = fn; };
export const goToEvent = (ev) => { if (_goToEvent) _goToEvent(ev); };

export const registerSetDark = (fn) => { _setDark = fn; };
export const toggleDark = () => { if (_setDark) _setDark(d => !d); };
