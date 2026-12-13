const documents=new WeakSet();
export function initHoverTooltips(root=document){
 const document=root.nodeType===9?root:root.ownerDocument;if(!document||documents.has(document))return;documents.add(document);const view=document.defaultView;let active,frame;
 const selector='.ui-hover-tooltip[data-tooltip-position="top"][data-tooltip-align],.ui-hover-tooltip[data-tooltip-position="left"]';
 function position(node){
  if(!node?.isConnected)return;const box=node.getBoundingClientRect(),style=view.getComputedStyle(node,'::after'),edge=(parseFloat(style.paddingInlineStart)||0)+(parseFloat(style.paddingInlineEnd)||0),width=document.documentElement.clientWidth,end=node.dataset.tooltipAlign==='end';
  if(node.dataset.tooltipPosition==='left'){
   node.removeAttribute('data-tooltip-fallback');node.style.removeProperty('--hover-tooltip-available-width');
   const naturalWidth=parseFloat(view.getComputedStyle(node,'::after').width)||0,gap=parseFloat(view.getComputedStyle(node).getPropertyValue('--spacing-xs'))||edge;
   if(box.left-edge-gap>=naturalWidth){node.style.setProperty('--hover-tooltip-available-width',Math.max(0,box.left-edge-gap)+'px');node.style.setProperty('--hover-tooltip-shift','0px');return;}
   node.dataset.tooltipFallback='top';
  }
  const side=node.dataset.tooltipPosition==='left',alignEnd=side||end,natural=side?(parseFloat(view.getComputedStyle(node,'::after').width)||0):0,anchor=alignEnd?Math.min(Math.max(box.right,side?natural+edge:0),width-edge):Math.max(box.left,edge),available=alignEnd?anchor-edge:width-edge-anchor,shift=anchor-(alignEnd?box.right:box.left);
  node.style.setProperty('--hover-tooltip-available-width',Math.max(0,available)+'px');node.style.setProperty('--hover-tooltip-shift',shift+'px');
 }
 function enter(event){const node=event.target?.closest?.(selector);if(node){active=node;position(node);}}
 function update(){if(frame)return;frame=view.requestAnimationFrame(()=>{frame=null;if(active?.isConnected&&active.matches(':hover,:focus-within'))position(active);else active=null;});}
 document.addEventListener('pointerover',enter);document.addEventListener('focusin',enter);document.addEventListener('scroll',update,{capture:true,passive:true});view.addEventListener('resize',update,{passive:true});
}
if(typeof document!=='undefined')initHoverTooltips(document);
