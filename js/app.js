// Simple app to render books, provide search and a minimal cart using localStorage
const BOOKS_JSON = 'data/books.json';

const state = {
  books: [],
  cart: {}
};

function $(sel){return document.querySelector(sel)}
function $all(sel){return Array.from(document.querySelectorAll(sel))}

async function loadBooks(){
  try{
    const res = await fetch(BOOKS_JSON);
    if(!res.ok) throw new Error(`HTTP ${res.status}`);
    state.books = await res.json();
    console.log('Books loaded:', state.books.length, 'items');
  }catch(e){
    console.error('Failed to load books from', BOOKS_JSON, ':', e);
    state.books = [];
  }
}

function formatPrice(v){return parseFloat(v).toFixed(2)}

function renderGrid(){
  const booksGrid = $('#books-grid');
  const novelsGrid = $('#novels-grid');
  if(!booksGrid || !novelsGrid) return;
  
  // Clear grids first
  booksGrid.innerHTML = '';
  novelsGrid.innerHTML = '';
  
  // If no books loaded, show error but don't return
  if(!state.books || state.books.length === 0){
    console.warn('No books loaded from JSON');
    booksGrid.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:#666;">Books data not loaded. Please refresh the page.</p>';
    return;
  }
  
  state.books.forEach(b=>{
    const card = document.createElement('article');
    card.className = 'project';
    card.dataset.title = b.title;
    card.dataset.category = b.category;

    const img = document.createElement('img');
    img.src = b.img;
    img.alt = b.title;

    const title = document.createElement('div');
    title.className = 'title';
    title.textContent = b.title;

    const meta = document.createElement('div');
    meta.className = 'meta';

    const price = document.createElement('strong');
    price.className = 'price';
    price.textContent = '$' + formatPrice(b.price);

    const actions = document.createElement('div');
    const btnAdd = document.createElement('button');
    btnAdd.textContent = 'Add';
    btnAdd.dataset.id = b.id;
    btnAdd.addEventListener('click',()=>addToCart(b.id));

    actions.appendChild(btnAdd);
    meta.appendChild(price);
    meta.appendChild(actions);

    card.appendChild(img);
    card.appendChild(title);
    card.appendChild(meta);

    if(b.category === 'book') booksGrid.appendChild(card);
    else novelsGrid.appendChild(card);
  });
}

// CART
function loadCart(){
  try{
    const raw = localStorage.getItem('books_cart');
    state.cart = raw ? JSON.parse(raw) : {};
  }catch(e){state.cart = {}}
  updateCartUI();
}

function saveCart(){
  localStorage.setItem('books_cart', JSON.stringify(state.cart));
}

function addToCart(id){
  id = String(id);
  state.cart[id] = (state.cart[id]||0) + 1;
  saveCart();
  updateCartUI();
}

function removeFromCart(id){
  id = String(id);
  delete state.cart[id];
  saveCart();
  updateCartUI();
}

function updateCartUI(){
  const count = Object.values(state.cart).reduce((s,v)=>s+v,0);
  $('#cart-count').textContent = count;
  const itemsEl = $('#cart-items');
  itemsEl.innerHTML = '';
  let total = 0;
  Object.entries(state.cart).forEach(([id,qty])=>{
    const book = state.books.find(b=>String(b.id)===String(id));
    if(!book) return;
    const row = document.createElement('div');
    row.style.display='flex';row.style.justifyContent='space-between';row.style.alignItems='center';row.style.padding='8px 0';
    row.innerHTML = `<div>${book.title} <small style="color:#666">x${qty}</small></div>`;
    const right = document.createElement('div');
    right.style.display='flex';right.style.gap='8px';
    const price = document.createElement('div');
    price.textContent = '$' + formatPrice(book.price*qty);
    const rm = document.createElement('button');
    rm.textContent='Remove';rm.style.background='transparent';rm.style.border='none';rm.style.color='var(--accent-2)';rm.style.cursor='pointer';
    rm.addEventListener('click',()=>removeFromCart(id));
    right.appendChild(price);
    right.appendChild(rm);
    row.appendChild(right);
    itemsEl.appendChild(row);
    total += book.price*qty;
  });
  $('#cart-total').textContent = '$' + formatPrice(total);
}

// drawer
function setupUI(){
  const cartToggle = $('#cart-toggle');
  const cartDrawer = $('#cart-drawer');
  const closeCart = $('#close-cart');
  if(cartToggle && cartDrawer){
    cartToggle.addEventListener('click',()=>{
      cartDrawer.style.transform = 'translateX(0)';
      cartDrawer.setAttribute('aria-hidden','false');
    });
  }
  if(closeCart && cartDrawer){
    closeCart.addEventListener('click',()=>{
      cartDrawer.style.transform = 'translateX(110%)';
      cartDrawer.setAttribute('aria-hidden','true');
    });
  }
  // init hidden style
  if(cartDrawer){
    cartDrawer.style.position='fixed';
    cartDrawer.style.top='0';
    cartDrawer.style.right='0';
    cartDrawer.style.width='320px';
    cartDrawer.style.height='100%';
    cartDrawer.style.background='#fff';
    cartDrawer.style.boxShadow='-8px 0 24px rgba(0,0,0,.12)';
    cartDrawer.style.padding='16px';
    cartDrawer.style.transform='translateX(110%)';
    cartDrawer.style.transition='transform .28s ease';
    cartDrawer.style.zIndex='200';
  }

  // mobile nav toggle
  const navToggle = $('#nav-toggle');
  if(navToggle){
    navToggle.addEventListener('click', ()=>{
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      document.body.classList.toggle('nav-open');
    });
  }
  // close nav when clicking a link
  $all('.nav-links a').forEach(a=>a.addEventListener('click', ()=>{
    document.body.classList.remove('nav-open');
    const nt = $('#nav-toggle'); if(nt) nt.setAttribute('aria-expanded','false');
  }));
}

// Chat functionality
function setupChat(){
  const chatInput = $('#chat-input');
  const chatSend = $('#chat-send');
  const chatBox = $('#chat-box');
  const names = ['Sara', 'Ahmed', 'Lina', 'Omar', 'Mona', 'Karim'];
  
  if(!chatInput || !chatSend) return;
  
  function addMessage(text, sender='user'){
    const msg = document.createElement('div');
    msg.className = `chat-message ${sender}`;
    msg.textContent = text;
    chatBox.appendChild(msg);
    chatBox.scrollTop = chatBox.scrollHeight;
  }
  
  function getRandomName(){
    return names[Math.floor(Math.random() * names.length)];
  }
  
  const responses = [
    'I loved that book! 📖',
    'Great choice! Have you read the sequel?',
    'That\'s my favorite too!',
    'Highly recommend it to everyone! ⭐',
    'The story was amazing!',
    'I couldn\'t put it down!',
    'Best book I\'ve read this year! 🎉',
    'Totally agree with you! 👍'
  ];
  
  chatSend.addEventListener('click', ()=>{
    const text = chatInput.value.trim();
    if(!text) return;
    addMessage(text, 'user');
    chatInput.value = '';
    
    setTimeout(()=>{
      const response = responses[Math.floor(Math.random() * responses.length)];
      const name = getRandomName();
      addMessage(`${name}: ${response}`, 'other');
    }, 300);
  });
  
  chatInput.addEventListener('keypress', (e)=>{
    if(e.key === 'Enter'){
      chatSend.click();
    }
  });
}

// init
(async function(){
  await loadBooks();
  renderGrid();
  loadCart();
  setupUI();
  setupChat();
})();
