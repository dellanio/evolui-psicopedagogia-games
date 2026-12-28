// The orthographic projections are exact for our six wooden solids.
export const solids = {
  bola:     ['Bola',     'círculo',   'círculo'],
  cubo:     ['Cubo',     'quadrado',  'quadrado'],
  cilindro: ['Cilindro', 'retângulo', 'círculo'],
  cone:     ['Cone',     'triângulo', 'círculo'],
  piramide: ['Pirâmide', 'triângulo', 'quadrado'],
  prisma:   ['Prisma',   'triângulo', 'retângulo']
};
export function matches(target, selected, top, flipped, both) {
  const view = (key, fromAbove) => solids[key][fromAbove ? 2 : 1];
  return view(target, top) === view(selected, flipped)
    && (!both || view(target,!top) === view(selected,!flipped));
}
export const shadowTasks = {
  1: [
    {shape:'bola', options:['cubo','bola']},
    {shape:'cone', options:['cone','cilindro']},
    {shape:'cilindro', options:['piramide','cilindro']}
  ],
  2: [
    {shape:'cilindro', top:true, options:['cilindro']},
    {shape:'prisma', top:false, options:['prisma']},
    {shape:'piramide', top:true, options:['piramide']}
  ],
  3: [
    {shape:'piramide', options:['cone','prisma','piramide']},
    {shape:'cilindro', top:true, options:['cilindro','cone','bola']},
    {shape:'prisma', top:true, options:['piramide','prisma','cilindro']}
  ]
};

// On this particular fixed, grippy slope only the round surfaces roll.
export const rolls = {bola:true, cubo:false, deitado:true, base:false};
export function experiment(history, id, expected) {
  const last = {id,expected,outcome:rolls[id]};
  return [...history.filter(row => row.id !== id),last].slice(-2);
}

export const animals = ['peixe','raposa','coruja'];
export const figureSlots = (id,level) => Array.from({length:level+1},(_,i)=>id+'-'+i);
export function place(state, slots, piece, i, free=false) {
  if (!slots[i] || !piece) return state;
  if (!free && (state[i] || piece!==slots[i] || Object.values(state).includes(piece))) return state;
  return {...state,[i]:piece};
}
export function quilt(level) {
  const cols = level===3 ? 3 : 2;
  const width = 600/cols, height = level===1 ? 360 : 180;
  return Array.from({length:level*2},(_,index)=>{
    const col=index%cols, row=Math.floor(index/cols);
    return {id:'retalho-'+index, width,height,row,col,
      viewBox:[col*width,row*height,width,height].join(' ')};
  });
}

export const undo = ops => ops.slice(0,-1);
export function picture(ops) {
  const colors={}, lines=[];
  for (const op of ops) {
    if (op.points) lines.push(op);
    else colors[op.region]=op.fabric;
  }
  return {colors,lines};
}
// Transfer plain geometry, not an SVG string. Both games use the same renderer.
export function readDesign(value) {
  const valid = (n,max) => Number.isInteger(n) && n>=0 && n<=max;
  if (!valid(value?.molde,5) || !Array.isArray(value.operacoes)) return null;
  const operacoes=[];
  for (const op of value.operacoes) {
    if (!valid(op?.fabric,4)) return null;
    if (valid(op.region,5)) operacoes.push({region:op.region, fabric:op.fabric});
    else if (Array.isArray(op.points) && op.points.length && op.points.every(p =>
      Array.isArray(p) && valid(p[0],600) && valid(p[1],360))) {
      operacoes.push({points:op.points.map(([x,y])=>[x,y]), fabric:op.fabric});
    } else return null;
  }
  return {molde:value.molde,operacoes};
}
