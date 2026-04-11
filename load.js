function saveGrid(){
  let data = grid.map(row =>
    row.map(n => ({
      wall:n.wall,
      weight:n.weight
    }))
  );
  localStorage.setItem("grid", JSON.stringify(data));
}

function loadGrid(){
  let data = JSON.parse(localStorage.getItem("grid"));
  if(!data) return;

  for(let r=0;r<grid.length;r++){
    for(let c=0;c<grid[0].length;c++){
      grid[r][c].wall = data[r][c].wall;
      grid[r][c].weight = data[r][c].weight;

      if(grid[r][c].wall)
        grid[r][c].el.classList.add("wall");
    }
  }
}
