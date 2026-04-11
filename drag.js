cell.onmousedown = () => dragging = node;

cell.onmouseover = () => {
  if(dragging){
    dragging.el.classList.remove("start");
    node.el.classList.add("start");
    start = node;
    dragging = node;
  }
};
