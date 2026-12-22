// A page's intro plays on the reader's first visit to it in a session. This
// script, run before the first paint, marks a repeat visit with
// data-intro-seen on <html>; motion.css then lands every entrance inside
// [data-intro] at once.
export const INTRO_SCRIPT = `(()=>{try{var k="intro:"+location.pathname;if(sessionStorage.getItem(k))document.documentElement.dataset.introSeen="";else sessionStorage.setItem(k,"1")}catch(e){}})();`;
