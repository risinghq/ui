// An entrance marked data-onview waits until it scrolls into view. This
// script, run before the first paint, sets data-view-wait on <html>, so
// motion.css holds each such entrance at its starting state, then adds
// data-in-view to the element once it is in view, which plays the entrance
// once. Entrances that come into view together are numbered in --view-i,
// in page order, so each waits one --view-stagger more than the last. Without this script, or without IntersectionObserver, the entrance
// plays at first render and nothing stays hidden.
export const ON_VIEW_SCRIPT = `(()=>{if(!window.IntersectionObserver)return;var d=document.documentElement;d.dataset.viewWait="";var o=new IntersectionObserver(function(es){var k=0;es.forEach(function(e){var t=e.target;if(e.isIntersecting){if(k)t.style.setProperty("--view-i",k);k++;t.dataset.inView="";o.unobserve(t)}})});function w(n){if(n.matches("[data-onview]"))o.observe(n);n.querySelectorAll("[data-onview]").forEach(function(x){o.observe(x)})}addEventListener("DOMContentLoaded",function(){w(document.body);new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(function(n){if(n.nodeType==1)w(n)})})}).observe(document.body,{childList:true,subtree:true})})})();`;
