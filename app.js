const STORAGE_KEYS = {
  products: 'tiosam_products_v2',
  favorites: 'tiosam_favorites_v2',
  user: 'tiosam_user_v2',
  chats: 'tiosam_chats_v2'
};

const sampleProducts = [
  {
    id: crypto.randomUUID(),
    title: 'Samsung Galaxy A14 4G',
    category: 'Celulares',
    price: 899.9,
    image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80',
    seller: 'TioSam Tech',
    rating: 4.8,
    description: 'Celular usado em ótimo estado, bateria boa, pronto para uso. Ideal para revenda rápida.',
    ownerId: 'seed',
    createdAt: Date.now() - 1000000
  },
  {
    id: crypto.randomUUID(),
    title: 'Headset Gamer RGB',
    category: 'Games',
    price: 149.9,
    image: 'https://images.unsplash.com/photo-1585298723682-7115561c51b7?auto=format&fit=crop&w=800&q=80',
    seller: 'Loja Wizard',
    rating: 4.6,
    description: 'Headset com som limpo, microfone integrado e visual gamer. Excelente custo-benefício.',
    ownerId: 'seed',
    createdAt: Date.now() - 800000
  },
  {
    id: crypto.randomUUID(),
    title: 'Kit Carregador Tipo-C',
    category: 'Acessórios',
    price: 39.9,
    image: 'https://images.unsplash.com/photo-1580910051074-3eb694886505?auto=format&fit=crop&w=800&q=80',
    seller: 'Centro Mobile',
    rating: 4.9,
    description: 'Cabo reforçado e fonte com carregamento rápido. Ótimo para quem revende acessórios.',
    ownerId: 'seed',
    createdAt: Date.now() - 600000
  },
  {
    id: crypto.randomUUID(),
    title: 'Notebook para estudos',
    category: 'Informática',
    price: 1699,
    image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80',
    seller: 'InfoPoint',
    rating: 4.5,
    description: 'Notebook usado, bom para navegação, estudos e tarefas do dia a dia. Pronto para entrega.',
    ownerId: 'seed',
    createdAt: Date.now() - 300000
  }
];

const state = {
  products: load(STORAGE_KEYS.products, sampleProducts),
  favorites: load(STORAGE_KEYS.favorites, []),
  chats: load(STORAGE_KEYS.chats, {}),
  currentUser: load(STORAGE_KEYS.user, null),
  activeProductId: null,
  editingId: null,
  showFavoritesOnly: false
};

function load(key, fallback) {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch {
    return fallback;
  }
}

function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

const els = {
  grid: document.getElementById('productGrid'),
  searchInput: document.getElementById('searchInput'),
  categoryFilter: document.getElementById('categoryFilter'),
  maxPriceFilter: document.getElementById('maxPriceFilter'),
  sortFilter: document.getElementById('sortFilter'),
  clearFiltersBtn: document.getElementById('clearFiltersBtn'),
  resultsInfo: document.getElementById('resultsInfo'),
  favoritesBtn: document.getElementById('favoritesBtn'),
  favoritesCount: document.getElementById('favoritesCount'),
  favoritesList: document.getElementById('favoritesList'),
  myProductsList: document.getElementById('myProductsList'),
  productForm: document.getElementById('productForm'),
  productModal: document.getElementById('productModal'),
  productDetails: document.getElementById('productDetails'),
  authModal: document.getElementById('authModal'),
  loginBtn: document.getElementById('loginBtn'),
  userBox: document.getElementById('userBox'),
  announceBtn: document.getElementById('announceBtn'),
  seeProductsBtn: document.getElementById('seeProductsBtn'),
  openMyProductsBtn: document.getElementById('openMyProductsBtn')
};

function formatPrice(value) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function getFilteredProducts() {
  const search = els.searchInput.value.trim().toLowerCase();
  const category = els.categoryFilter.value;
  const maxPrice = parseFloat(els.maxPriceFilter.value || '0');
  const sort = els.sortFilter.value;

  let list = [...state.products];

  if (state.showFavoritesOnly) {
    list = list.filter(p => state.favorites.includes(p.id));
  }
  if (search) {
    list = list.filter(p =>
      p.title.toLowerCase().includes(search) ||
      p.category.toLowerCase().includes(search) ||
      p.seller.toLowerCase().includes(search)
    );
  }
  if (category) list = list.filter(p => p.category === category);
  if (maxPrice > 0) list = list.filter(p => Number(p.price) <= maxPrice);

  if (sort === 'priceAsc') list.sort((a, b) => a.price - b.price);
  if (sort === 'priceDesc') list.sort((a, b) => b.price - a.price);
  if (sort === 'rating') list.sort((a, b) => b.rating - a.rating);
  if (sort === 'recent') list.sort((a, b) => b.createdAt - a.createdAt);

  return list;
}

function renderProducts() {
  const list = getFilteredProducts();
  els.resultsInfo.textContent = `${list.length} produto(s) encontrado(s)` + (state.showFavoritesOnly ? ' em favoritos.' : '.');
  els.favoritesCount.textContent = state.favorites.length;

  if (!list.length) {
    els.grid.innerHTML = `<div class="empty-state">Nenhum produto encontrado com esses filtros.</div>`;
    return;
  }

  els.grid.innerHTML = list.map(product => {
    const isFav = state.favorites.includes(product.id);
    return `
      <article class="product-card card">
        <img class="product-image" src="${product.image}" alt="${product.title}" />
        <div class="row">
          <span class="chip">${product.category}</span>
          <span class="chip">⭐ ${product.rating.toFixed(1)}</span>
        </div>
        <div class="product-meta">
          <div>
            <h3 class="product-title">${product.title}</h3>
            <div class="muted tiny">Vendedor: ${product.seller}</div>
          </div>
          <button class="icon-btn" onclick="toggleFavorite('${product.id}')">${isFav ? '❤' : '♡'}</button>
        </div>
        <div class="price">${formatPrice(product.price)}</div>
        <p class="muted">${product.description.slice(0, 86)}...</p>
        <div class="action-row">
          <button class="primary-btn" onclick="openProductDetails('${product.id}')">Ver produto</button>
          ${state.currentUser?.id === product.ownerId ? `<button class="secondary-btn" onclick="editProduct('${product.id}')">Editar</button>` : ''}
        </div>
      </article>
    `;
  }).join('');
}

function renderFavorites() {
  const items = state.products.filter(p => state.favorites.includes(p.id));
  if (!items.length) {
    els.favoritesList.className = 'mini-list empty-state';
    els.favoritesList.innerHTML = 'Nenhum favorito ainda.';
    return;
  }
  els.favoritesList.className = 'mini-list';
  els.favoritesList.innerHTML = items.map(item => `
    <div class="mini-item">
      <img src="${item.image}" alt="${item.title}">
      <div>
        <strong>${item.title}</strong>
        <div class="muted tiny">${item.seller}</div>
        <div class="tiny">${formatPrice(item.price)}</div>
      </div>
      <div class="action-row">
        <button class="secondary-btn" onclick="openProductDetails('${item.id}')">Abrir</button>
      </div>
    </div>
  `).join('');
}

function renderMyProducts() {
  const uid = state.currentUser?.id;
  const mine = state.products.filter(p => p.ownerId === uid);
  if (!uid || !mine.length) {
    els.myProductsList.className = 'mini-list empty-state';
    els.myProductsList.innerHTML = uid ? 'Nenhum anúncio cadastrado pelo seu usuário.' : 'Faça login para ver seus anúncios.';
    return;
  }

  els.myProductsList.className = 'mini-list';
  els.myProductsList.innerHTML = mine.map(item => `
    <div class="mini-item">
      <img src="${item.image}" alt="${item.title}">
      <div>
        <strong>${item.title}</strong>
        <div class="muted tiny">${item.category} · ${formatPrice(item.price)}</div>
      </div>
      <div class="action-row">
        <button class="secondary-btn" onclick="editProduct('${item.id}')">Editar</button>
        <button class="secondary-btn" onclick="removeProduct('${item.id}')">Excluir</button>
      </div>
    </div>
  `).join('');
}

function renderUserBox() {
  if (!state.currentUser) {
    els.userBox.innerHTML = `<p>Entre para publicar, salvar favoritos e conversar com vendedores.</p>`;
    els.loginBtn.textContent = 'Entrar';
    return;
  }
  els.userBox.innerHTML = `
    <strong>${state.currentUser.name}</strong>
    <p class="muted tiny">Login via ${state.currentUser.provider}</p>
    <div class="action-row">
      <button class="secondary-btn" onclick="document.getElementById('publishSection').scrollIntoView({behavior:'smooth'})">Anunciar</button>
      <button class="secondary-btn" onclick="logout()">Sair</button>
    </div>
  `;
  els.loginBtn.textContent = state.currentUser.name;
}

function openProductDetails(productId) {
  state.activeProductId = productId;
  const product = state.products.find(p => p.id === productId);
  if (!product) return;

  const chatKey = product.id;
  const messages = state.chats[chatKey] || [
    { author: product.seller, text: 'Olá! Este produto ainda está disponível.', mine: false }
  ];
  const isFav = state.favorites.includes(product.id);

  els.productDetails.innerHTML = `
    <div class="details-grid">
      <div>
        <img class="details-image" src="${product.image}" alt="${product.title}">
      </div>
      <div class="details-main">
        <div class="row">
          <span class="chip">${product.category}</span>
          <span class="chip">Produto detalhado</span>
        </div>
        <h2>${product.title}</h2>
        <div class="details-price">${formatPrice(product.price)}</div>
        <p>${product.description}</p>

        <div class="action-row">
          <button class="primary-btn" onclick="toggleFavorite('${product.id}')">${isFav ? 'Remover dos favoritos' : 'Salvar nos favoritos'}</button>
          <button class="secondary-btn" onclick="startChatFocus()">Falar com vendedor</button>
        </div>

        <div class="seller-box">
          <h3>Perfil do vendedor</h3>
          <p><strong>${product.seller}</strong></p>
          <p class="rating-stars">⭐ ${product.rating.toFixed(1)} / 5</p>
          <p class="muted tiny">Sistema de avaliações pronto no layout. Depois dá para ligar isso a um banco real.</p>
        </div>

        <div class="chat-box">
          <h3>Chat comprador x vendedor</h3>
          <div id="chatMessages" class="chat-messages">
            ${messages.map(m => `<div class="message ${m.mine ? 'me' : ''}"><strong>${m.author}:</strong> ${m.text}</div>`).join('')}
          </div>
          <form class="chat-form" onsubmit="sendMessage(event, '${product.id}')">
            <input id="chatInput" type="text" placeholder="Digite sua mensagem para o vendedor..." required>
            <button class="primary-btn" type="submit">Enviar</button>
          </form>
        </div>
      </div>
    </div>
  `;

  els.productModal.classList.remove('hidden');
  els.productModal.setAttribute('aria-hidden', 'false');
}

function closeModal(type) {
  if (type === 'modal') {
    els.productModal.classList.add('hidden');
    els.productModal.setAttribute('aria-hidden', 'true');
  }
  if (type === 'auth') {
    els.authModal.classList.add('hidden');
    els.authModal.setAttribute('aria-hidden', 'true');
  }
}

function toggleFavorite(id) {
  if (state.favorites.includes(id)) {
    state.favorites = state.favorites.filter(f => f !== id);
  } else {
    state.favorites.push(id);
  }
  save(STORAGE_KEYS.favorites, state.favorites);
  renderProducts();
  renderFavorites();

  if (state.activeProductId === id && !els.productModal.classList.contains('hidden')) {
    openProductDetails(id);
  }
}
window.toggleFavorite = toggleFavorite;
window.openProductDetails = openProductDetails;

function handleProductSubmit(event) {
  event.preventDefault();
  if (!state.currentUser) {
    els.authModal.classList.remove('hidden');
    return;
  }

  const formData = new FormData(event.target);
  const payload = Object.fromEntries(formData.entries());

  const product = {
    id: state.editingId || crypto.randomUUID(),
    title: payload.title.trim(),
    category: payload.category,
    price: Number(payload.price),
    image: payload.image.trim(),
    seller: payload.seller.trim(),
    rating: Number(payload.rating),
    description: payload.description.trim(),
    ownerId: state.currentUser.id,
    createdAt: state.editingId ? state.products.find(p => p.id === state.editingId)?.createdAt || Date.now() : Date.now()
  };

  if (state.editingId) {
    state.products = state.products.map(p => p.id === state.editingId ? product : p);
    state.editingId = null;
  } else {
    state.products.unshift(product);
  }

  save(STORAGE_KEYS.products, state.products);
  event.target.reset();
  renderAll();
  document.getElementById('myProductsSection').scrollIntoView({ behavior: 'smooth' });
}

function editProduct(id) {
  const product = state.products.find(p => p.id === id);
  if (!product) return;
  if (state.currentUser?.id !== product.ownerId) return;

  state.editingId = id;
  const form = els.productForm;
  form.title.value = product.title;
  form.category.value = product.category;
  form.price.value = product.price;
  form.image.value = product.image;
  form.seller.value = product.seller;
  form.rating.value = product.rating;
  form.description.value = product.description;
  document.getElementById('publishSection').scrollIntoView({ behavior: 'smooth' });
}
window.editProduct = editProduct;

function removeProduct(id) {
  const product = state.products.find(p => p.id === id);
  if (!product || state.currentUser?.id !== product.ownerId) return;
  state.products = state.products.filter(p => p.id !== id);
  state.favorites = state.favorites.filter(f => f !== id);
  delete state.chats[id];
  save(STORAGE_KEYS.products, state.products);
  save(STORAGE_KEYS.favorites, state.favorites);
  save(STORAGE_KEYS.chats, state.chats);
  renderAll();
}
window.removeProduct = removeProduct;

function sendMessage(event, productId) {
  event.preventDefault();
  if (!state.currentUser) {
    els.authModal.classList.remove('hidden');
    return;
  }
  const input = document.getElementById('chatInput');
  const text = input.value.trim();
  if (!text) return;

  const product = state.products.find(p => p.id === productId);
  const chat = state.chats[productId] || [];
  chat.push({ author: state.currentUser.name, text, mine: true });
  chat.push({ author: product.seller, text: 'Recebi sua mensagem. Posso te passar mais detalhes.', mine: false });
  state.chats[productId] = chat;
  save(STORAGE_KEYS.chats, state.chats);
  input.value = '';
  openProductDetails(productId);
}
window.sendMessage = sendMessage;

function startChatFocus() {
  document.getElementById('chatInput')?.focus();
}
window.startChatFocus = startChatFocus;

function openAuth() {
  els.authModal.classList.remove('hidden');
  els.authModal.setAttribute('aria-hidden', 'false');
}

function fakeLogin(provider) {
  const names = {
    Google: 'Usuário Google',
    Facebook: 'Usuário Facebook',
    Email: 'Usuário Loja'
  };
  state.currentUser = {
    id: provider.toLowerCase(),
    name: names[provider],
    provider
  };
  save(STORAGE_KEYS.user, state.currentUser);
  closeModal('auth');
  renderAll();
}

function logout() {
  state.currentUser = null;
  save(STORAGE_KEYS.user, null);
  renderAll();
}
window.logout = logout;

function renderAll() {
  renderProducts();
  renderFavorites();
  renderMyProducts();
  renderUserBox();
}

els.productForm.addEventListener('submit', handleProductSubmit);
['input', 'change'].forEach(evt => {
  els.searchInput.addEventListener(evt, renderProducts);
  els.categoryFilter.addEventListener(evt, renderProducts);
  els.maxPriceFilter.addEventListener(evt, renderProducts);
  els.sortFilter.addEventListener(evt, renderProducts);
});

els.clearFiltersBtn.addEventListener('click', () => {
  els.searchInput.value = '';
  els.categoryFilter.value = '';
  els.maxPriceFilter.value = '';
  els.sortFilter.value = 'recent';
  state.showFavoritesOnly = false;
  renderProducts();
});

els.favoritesBtn.addEventListener('click', () => {
  state.showFavoritesOnly = !state.showFavoritesOnly;
  renderProducts();
  document.querySelector('.content').scrollIntoView({ behavior: 'smooth' });
});

els.loginBtn.addEventListener('click', openAuth);
els.announceBtn.addEventListener('click', () => document.getElementById('publishSection').scrollIntoView({ behavior: 'smooth' }));
els.seeProductsBtn.addEventListener('click', () => document.querySelector('.content').scrollIntoView({ behavior: 'smooth' }));
els.openMyProductsBtn.addEventListener('click', () => document.getElementById('myProductsSection').scrollIntoView({ behavior: 'smooth' }));

document.querySelectorAll('[data-provider]').forEach(btn => {
  btn.addEventListener('click', () => fakeLogin(btn.dataset.provider));
});

document.addEventListener('click', event => {
  const closeTarget = event.target.getAttribute('data-close');
  if (closeTarget) closeModal(closeTarget);
});

renderAll();
