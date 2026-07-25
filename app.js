/* ==========================================
   TIKTOK PROFILE CLONE - APPLICATION ENGINE
   ========================================== */

// --- 1. INDEXEDDB SETUP FOR MEDIA STORAGE ---
const DB_NAME = 'TikTokCloneDB';
const DB_VERSION = 1;
const STORE_NAME = 'post_media';

function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = (e) => resolve(e.target.result);
    request.onerror = (e) => reject(e.target.error);
  });
}

async function saveMediaBlob(id, mediaData) {
  try {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.put({ id, mediaData });
    return tx.complete;
  } catch (err) {
    console.error('Error saving media to IndexedDB:', err);
  }
}

async function getMediaBlob(id) {
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(id);
      req.onsuccess = () => resolve(req.result ? req.result.mediaData : null);
      req.onerror = () => resolve(null);
    });
  } catch (err) {
    console.error('Error getting media from IndexedDB:', err);
    return null;
  }
}

async function deleteMediaBlob(id) {
  try {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.delete(id);
  } catch (err) {
    console.error('Error deleting media from IndexedDB:', err);
  }
}


// --- 2. STATE MANAGEMENT & DEFAULTS ---
const DEFAULT_PROFILE = {
  name: 'Gabrielly Silva',
  handle: '@gabrielly_tiktok',
  bio: '✨ Criadora de conteúdo | 📍 Brasil 🇧🇷\n🚀 Apaixonada por vídeos, dança e rotina!\n👇 Veja minhas últimas fotos e vídeos abaixo',
  following: '0',
  baseFollowers: 1000,
  createdAt: Date.now() - (10 * 24 * 3600 * 1000), // Created 10 days ago
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80'
};

const DEFAULT_POSTS = [
  {
    id: 'post_sample_1',
    mediaType: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=600&auto=format&fit=crop&q=80',
    caption: 'Vibes de verão ✨ praia e sol! #verão #vlog',
    createdAt: Date.now() - (4 * 3600 * 1000), // 4 hours ago
    baseViews: 0,
    baseLikes: 5,
    commentsCount: 3,
    isLiked: false
  },
  {
    id: 'post_sample_2',
    mediaType: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=600&auto=format&fit=crop&q=80',
    caption: 'Look do dia! O que acharam? 💕 #outfit #style',
    createdAt: Date.now() - (12 * 3600 * 1000), // 12 hours ago
    baseViews: 0,
    baseLikes: 8,
    commentsCount: 5,
    isLiked: true
  },
  {
    id: 'post_sample_3',
    mediaType: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=600&auto=format&fit=crop&q=80',
    caption: 'Sorria para a vida! 😄 Novo projeto chegando...',
    createdAt: Date.now() - (24 * 3600 * 1000), // 1 day ago
    baseViews: 0,
    baseLikes: 12,
    commentsCount: 6,
    isLiked: false
  },
  {
    id: 'post_sample_4',
    mediaType: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=600&auto=format&fit=crop&q=80',
    caption: 'Viagem inesquecível ✈️ Pôr do sol mágico!',
    createdAt: Date.now() - (48 * 3600 * 1000), // 2 days ago
    baseViews: 0,
    baseLikes: 18,
    commentsCount: 9,
    isLiked: false
  },
  {
    id: 'post_sample_5',
    mediaType: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&auto=format&fit=crop&q=80',
    caption: 'Ensaio fotográfico urbano 📸✨',
    createdAt: Date.now() - (72 * 3600 * 1000), // 3 days ago
    baseViews: 0,
    baseLikes: 24,
    commentsCount: 11,
    isLiked: false
  },
  {
    id: 'post_sample_6',
    mediaType: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=600&auto=format&fit=crop&q=80',
    caption: 'Treino pago de hoje 💪 foco total!',
    createdAt: Date.now() - (120 * 3600 * 1000), // 5 days ago
    baseViews: 0,
    baseLikes: 35,
    commentsCount: 14,
    isLiked: true
  }
];

let state = {
  profile: { ...DEFAULT_PROFILE },
  posts: []
};

// Real-time ticking bonus views counter
const liveBonusMap = new Map();

// Active post being viewed in full screen viewer
let activePostId = null;


// --- 3. HELPER FUNCTIONS ---

function loadState() {
  const savedProfile = localStorage.getItem('tiktok_profile_data');
  if (savedProfile) {
    try {
      state.profile = JSON.parse(savedProfile);
    } catch (e) {
      console.error(e);
    }
  }

  const savedPosts = localStorage.getItem('tiktok_posts_meta');
  if (savedPosts) {
    try {
      state.posts = JSON.parse(savedPosts);
    } catch (e) {
      console.error(e);
      state.posts = [...DEFAULT_POSTS];
    }
  } else {
    state.posts = [...DEFAULT_POSTS];
    savePostsMeta();
  }
}

function saveProfileState() {
  localStorage.setItem('tiktok_profile_data', JSON.stringify(state.profile));
}

function savePostsMeta() {
  localStorage.setItem('tiktok_posts_meta', JSON.stringify(state.posts));
}

// Pseudo-random generator for 2-hour block (returns 1..10)
function getBlockRandomIncrement(postId, blockIndex) {
  let hash = 0;
  const str = postId + '_block_' + blockIndex;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  const positiveHash = Math.abs(hash);
  return (positiveHash % 10) + 1; // 1 to 10
}

// Pseudo-random generator for day-based increments (returns minVal to maxVal)
function getDayRandomIncrement(seedKey, dayIndex, minVal, maxVal) {
  let hash = 0;
  const str = seedKey + '_day_' + dayIndex;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  const range = (maxVal - minVal + 1);
  return (Math.abs(hash) % range) + minVal;
}

// Calculate current views automatically: +1 to +10 every 2 hours, max 50 per 24 hours
function calculatePostViews(post) {
  const now = Date.now();
  const elapsedMs = Math.max(0, now - post.createdAt);
  const elapsedHours = elapsedMs / (3600 * 1000);
  
  const total2HourBlocks = Math.floor(elapsedHours / 2);
  
  let totalViews = (post.baseViews || 0);
  let currentBlockIndex = 0;

  while (currentBlockIndex < total2HourBlocks) {
    let dayViews = 0;
    const blocksForThisDay = Math.min(12, total2HourBlocks - currentBlockIndex);
    
    for (let b = 0; b < blocksForThisDay; b++) {
      const inc = getBlockRandomIncrement(post.id, currentBlockIndex + b);
      dayViews += inc;
    }

    // Limit maximum 50 views per day (24 hours)
    dayViews = Math.min(50, dayViews);
    totalViews += dayViews;

    currentBlockIndex += blocksForThisDay;
  }

  return totalViews;
}

// Calculate Followers: Starts at base (1,000) and increases by 1 to 10 per day
function calculateFollowers(profile) {
  const base = parseInt(profile.baseFollowers) || 1000;
  const startDate = profile.createdAt || (Date.now() - (10 * 24 * 3600 * 1000));
  const elapsedDays = Math.floor(Math.max(0, Date.now() - startDate) / (24 * 3600 * 1000));
  
  let bonusFollowers = 0;
  for (let d = 0; d < elapsedDays; d++) {
    bonusFollowers += getDayRandomIncrement('followers', d, 1, 10);
  }
  
  const total = base + bonusFollowers;
  return total.toLocaleString('pt-BR');
}

// Calculate Post Likes: Starts small and grows 1 to 3 per day
function calculatePostLikes(post) {
  const elapsedMs = Math.max(0, Date.now() - post.createdAt);
  const elapsedDays = Math.floor(elapsedMs / (24 * 3600 * 1000));
  
  let totalLikes = (post.baseLikes || 0);
  for (let d = 0; d < elapsedDays; d++) {
    totalLikes += getDayRandomIncrement(post.id + '_likes', d, 1, 3);
  }
  
  if (post.isLiked) {
    totalLikes += 1;
  }
  
  return totalLikes;
}

// Calculate Profile Total Likes = Sum of all post likes
function calculateTotalProfileLikes() {
  let sum = 0;
  state.posts.forEach(post => {
    sum += calculatePostLikes(post);
  });
  return sum.toLocaleString('pt-BR');
}

// Format numbers into human-readable TikTok style (1.4K, 24.8K, 1.2M)
function formatNumber(num) {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
  }
  return num.toString();
}

function showToast(message) {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerText = message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 300);
  }, 2800);
}


// --- 4. RENDERERS ---

function renderProfile() {
  const p = state.profile;
  document.getElementById('header-name').innerText = p.name;
  document.getElementById('user-display-name').innerText = p.name;
  document.getElementById('user-handle').innerText = p.handle;
  document.getElementById('user-bio').innerText = p.bio;
  
  // Following is always 0
  document.getElementById('stat-following').innerText = '0';
  
  // Followers starts at 1,000 + 1..10/day
  document.getElementById('stat-followers').innerText = calculateFollowers(p);
  
  // Likes is sum of all post likes
  document.getElementById('stat-likes').innerText = calculateTotalProfileLikes();

  const avatarImg = document.getElementById('profile-avatar');
  if (p.avatar) {
    avatarImg.src = p.avatar;
  }
}

async function renderGrid() {
  const grid = document.getElementById('posts-grid');
  const emptyState = document.getElementById('empty-grid-state');
  grid.innerHTML = '';

  if (state.posts.length === 0) {
    emptyState.classList.remove('hidden');
    return;
  } else {
    emptyState.classList.add('hidden');
  }

  for (const post of state.posts) {
    const card = document.createElement('div');
    card.className = 'grid-item';
    card.setAttribute('data-id', post.id);

    const views = calculatePostViews(post);
    const viewsFormatted = formatNumber(views);

    let mediaSrc = post.mediaUrl;
    if (!mediaSrc) {
      mediaSrc = await getMediaBlob(post.id);
    }

    if (post.mediaType === 'video') {
      card.innerHTML = `
        <video src="${mediaSrc || ''}" preload="metadata" muted></video>
        <div class="grid-item-overlay">
          <div class="views-count-badge">
            <svg width="14" height="14" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
            <span class="views-num" id="views-tag-${post.id}">${viewsFormatted}</span>
          </div>
        </div>
      `;
    } else {
      card.innerHTML = `
        <img src="${mediaSrc || 'https://via.placeholder.com/400'}" alt="Post thumbnail" loading="lazy">
        <div class="grid-item-overlay">
          <div class="views-count-badge">
            <svg width="14" height="14" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
            <span class="views-num" id="views-tag-${post.id}">${viewsFormatted}</span>
          </div>
        </div>
      `;
    }

    card.addEventListener('click', () => openPostViewer(post.id));
    grid.appendChild(card);
  }
}

// Update view numbers on grid in real time without redrawing entire DOM
function updateGridLiveViews() {
  state.posts.forEach((post) => {
    // Add small random live tick
    const currentBonus = liveBonusMap.get(post.id) || 0;
    const addTick = Math.floor(Math.random() * 3) + 1;
    liveBonusMap.set(post.id, currentBonus + addTick);

    const tag = document.getElementById(`views-tag-${post.id}`);
    if (tag) {
      const views = calculatePostViews(post);
      tag.innerText = formatNumber(views);
    }
  });

  // Also update open viewer modal if active
  if (activePostId) {
    updateViewerLiveViews(activePostId);
  }
}


// --- 5. MODALS & INTERACTIONS ---

// A. PROFILE EDIT MODAL
const editModal = document.getElementById('modal-edit-profile');

document.getElementById('btn-edit-profile').addEventListener('click', () => {
  document.getElementById('input-name').value = state.profile.name;
  document.getElementById('input-handle').value = state.profile.handle;
  document.getElementById('input-bio').value = state.profile.bio;
  document.getElementById('edit-avatar-preview').src = state.profile.avatar;
  
  editModal.classList.remove('hidden');
});

document.getElementById('close-edit-modal').addEventListener('click', () => editModal.classList.add('hidden'));
document.getElementById('cancel-edit-modal').addEventListener('click', () => editModal.classList.add('hidden'));

document.getElementById('save-edit-modal').addEventListener('click', () => {
  state.profile.name = document.getElementById('input-name').value.trim() || state.profile.name;
  state.profile.handle = document.getElementById('input-handle').value.trim() || state.profile.handle;
  state.profile.bio = document.getElementById('input-bio').value.trim();

  const newAvatarSrc = document.getElementById('edit-avatar-preview').src;
  if (newAvatarSrc) {
    state.profile.avatar = newAvatarSrc;
  }

  saveProfileState();
  renderProfile();
  editModal.classList.add('hidden');
  showToast('Perfil atualizado com sucesso! ✨');
});

// Quick Avatar Upload Trigger
const avatarFileInput = document.getElementById('avatar-file-input');
const inputEditAvatarFile = document.getElementById('input-edit-avatar-file');

document.getElementById('avatar-wrapper').addEventListener('click', () => {
  avatarFileInput.click();
});

avatarFileInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (evt) => {
      state.profile.avatar = evt.target.result;
      saveProfileState();
      renderProfile();
      showToast('Foto de perfil alterada!');
    };
    reader.readAsDataURL(file);
  }
});

inputEditAvatarFile.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (evt) => {
      document.getElementById('edit-avatar-preview').src = evt.target.result;
    };
    reader.readAsDataURL(file);
  }
});


// B. UPLOAD POST MODAL
const uploadModal = document.getElementById('modal-upload-post');
const inputPostMedia = document.getElementById('input-post-media');
const dropzonePrompt = document.getElementById('dropzone-prompt');
const dropzonePreviewBox = document.getElementById('dropzone-preview-box');
const postImgPreview = document.getElementById('post-img-preview');
const postVideoPreview = document.getElementById('post-video-preview');

let pendingUploadMedia = null;

function openUploadModal() {
  pendingUploadMedia = null;
  dropzonePrompt.classList.remove('hidden');
  dropzonePreviewBox.classList.add('hidden');
  postImgPreview.classList.add('hidden');
  postVideoPreview.classList.add('hidden');
  document.getElementById('input-post-caption').value = '';
  uploadModal.classList.remove('hidden');
}

document.getElementById('btn-new-post').addEventListener('click', openUploadModal);
document.getElementById('btn-add-shortcut').addEventListener('click', openUploadModal);
document.getElementById('btn-bottom-plus').addEventListener('click', openUploadModal);
document.getElementById('btn-empty-upload').addEventListener('click', openUploadModal);

document.getElementById('close-upload-modal').addEventListener('click', () => uploadModal.classList.add('hidden'));
document.getElementById('cancel-upload-modal').addEventListener('click', () => uploadModal.classList.add('hidden'));

document.getElementById('upload-dropzone').addEventListener('click', (e) => {
  if (e.target.id !== 'btn-remove-preview') {
    inputPostMedia.click();
  }
});

inputPostMedia.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (evt) => {
      const result = evt.target.result;
      const isVideo = file.type.startsWith('video');

      pendingUploadMedia = {
        type: isVideo ? 'video' : 'image',
        data: result
      };

      dropzonePrompt.classList.add('hidden');
      dropzonePreviewBox.classList.remove('hidden');

      if (isVideo) {
        postVideoPreview.src = result;
        postVideoPreview.classList.remove('hidden');
        postImgPreview.classList.add('hidden');
      } else {
        postImgPreview.src = result;
        postImgPreview.classList.remove('hidden');
        postVideoPreview.classList.add('hidden');
      }
    };
    reader.readAsDataURL(file);
  }
});

document.getElementById('btn-remove-preview').addEventListener('click', (e) => {
  e.stopPropagation();
  pendingUploadMedia = null;
  dropzonePrompt.classList.remove('hidden');
  dropzonePreviewBox.classList.add('hidden');
  inputPostMedia.value = '';
});

document.getElementById('save-upload-modal').addEventListener('click', async () => {
  if (!pendingUploadMedia) {
    showToast('Por favor, selecione uma foto ou vídeo primeiro!');
    return;
  }

  const postId = 'post_' + Date.now();
  const caption = document.getElementById('input-post-caption').value.trim() || 'Nova publicação! ✨ #tiktok';

  // Save blob to IndexedDB
  await saveMediaBlob(postId, pendingUploadMedia.data);

  const newPost = {
    id: postId,
    mediaType: pendingUploadMedia.type,
    caption: caption,
    createdAt: Date.now(),
    baseViews: 0,
    baseLikes: 0,
    commentsCount: 0,
    isLiked: false
  };

  state.posts.unshift(newPost);
  savePostsMeta();
  renderGrid();
  renderProfile(); // Update profile total likes sum!

  uploadModal.classList.add('hidden');
  showToast('Publicado com sucesso na sua grade! 🎉');
});


// C. FULLSCREEN POST VIEWER MODAL
const viewerModal = document.getElementById('modal-view-post');

async function openPostViewer(postId) {
  const post = state.posts.find(p => p.id === postId);
  if (!post) return;

  activePostId = postId;
  
  const viewerImg = document.getElementById('viewer-img');
  const viewerVideo = document.getElementById('viewer-video');

  let mediaSrc = post.mediaUrl;
  if (!mediaSrc) {
    mediaSrc = await getMediaBlob(post.id);
  }

  if (post.mediaType === 'video') {
    viewerVideo.src = mediaSrc;
    viewerVideo.classList.remove('hidden');
    viewerImg.classList.add('hidden');
    viewerVideo.play().catch(e => console.log(e));
  } else {
    viewerImg.src = mediaSrc;
    viewerImg.classList.remove('hidden');
    viewerVideo.classList.add('hidden');
    viewerVideo.pause();
  }

  const likes = calculatePostLikes(post);

  document.getElementById('viewer-author-avatar').src = state.profile.avatar;
  document.getElementById('viewer-author-handle').innerText = state.profile.handle;
  document.getElementById('viewer-caption-text').innerText = post.caption;
  document.getElementById('viewer-likes-count').innerText = formatNumber(likes);
  document.getElementById('viewer-comments-count').innerText = formatNumber(post.commentsCount || 0);

  const likeBtn = document.getElementById('viewer-like-btn');
  if (post.isLiked) {
    likeBtn.classList.add('liked');
  } else {
    likeBtn.classList.remove('liked');
  }

  updateViewerLiveViews(postId);
  viewerModal.classList.remove('hidden');
}

function updateViewerLiveViews(postId) {
  const post = state.posts.find(p => p.id === postId);
  if (!post) return;
  const currentViews = calculatePostViews(post);
  const likes = calculatePostLikes(post);
  
  document.getElementById('viewer-live-views-text').innerText = 
    `👁️ ${currentViews.toLocaleString('pt-BR')} visualizações`;
  document.getElementById('viewer-likes-count').innerText = formatNumber(likes);
}

document.getElementById('close-viewer-modal').addEventListener('click', () => {
  const viewerVideo = document.getElementById('viewer-video');
  viewerVideo.pause();
  viewerModal.classList.add('hidden');
  activePostId = null;
});

// Like Button Action in Viewer
document.getElementById('viewer-like-btn').addEventListener('click', () => {
  if (!activePostId) return;
  const post = state.posts.find(p => p.id === activePostId);
  if (post) {
    post.isLiked = !post.isLiked;
    const likes = calculatePostLikes(post);
    document.getElementById('viewer-likes-count').innerText = formatNumber(likes);
    
    const likeBtn = document.getElementById('viewer-like-btn');
    if (post.isLiked) {
      likeBtn.classList.add('liked');
      showToast('Curtido! ❤️');
    } else {
      likeBtn.classList.remove('liked');
    }
    savePostsMeta();
    renderProfile(); // Update profile total likes sum!
  }
});

// Delete Post Action
document.getElementById('viewer-delete-btn').addEventListener('click', async () => {
  if (!activePostId) return;
  if (confirm('Tem certeza que deseja excluir esta foto/vídeo da grade?')) {
    const idToDelete = activePostId;
    state.posts = state.posts.filter(p => p.id !== idToDelete);
    savePostsMeta();
    await deleteMediaBlob(idToDelete);
    
    const viewerVideo = document.getElementById('viewer-video');
    viewerVideo.pause();
    viewerModal.classList.add('hidden');
    activePostId = null;
    
    renderGrid();
    showToast('Post removido da grade!');
  }
});

// Share Profile Button (Sem ação)
document.getElementById('btn-share-profile').addEventListener('click', (e) => {
  e.preventDefault();
  // Botão sem ação
});


// --- 6. PWA INSTALLATION LOGIC ---
let deferredPrompt = null;
const pwaBanner = document.getElementById('pwa-install-banner');
const pwaInstallBtn = document.getElementById('pwa-install-btn');
const pwaDismissBtn = document.getElementById('pwa-dismiss-btn');

// Verifica se já está instalado como PWA (standalone)
const isInStandaloneMode = () =>
  window.matchMedia('(display-mode: standalone)').matches ||
  window.navigator.standalone === true ||
  document.referrer.includes('android-app://');

// Mostra modal com instruções manuais para Android
function showManualInstallInstructions() {
  const overlay = document.getElementById('pwa-manual-overlay');
  if (overlay) overlay.classList.remove('hidden');
}

function hideManualInstallInstructions() {
  const overlay = document.getElementById('pwa-manual-overlay');
  if (overlay) overlay.classList.add('hidden');
}

// Captura o evento automático quando disponível
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  // Quando temos o prompt automático, mostra o banner
  pwaBanner.classList.remove('hidden');
});

// Esconde banner se já instalado
window.addEventListener('appinstalled', () => {
  deferredPrompt = null;
  pwaBanner.classList.add('hidden');
  showToast('✅ Aplicativo instalado com sucesso!');
});

// Botão instalar do banner
pwaInstallBtn.addEventListener('click', async () => {
  if (deferredPrompt) {
    // Tenta o prompt automático
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      showToast('✅ Obrigado por instalar o aplicativo!');
    }
    deferredPrompt = null;
    pwaBanner.classList.add('hidden');
  } else {
    // Sem prompt automático: mostra instruções manuais
    showManualInstallInstructions();
  }
});

pwaDismissBtn.addEventListener('click', () => {
  pwaBanner.classList.add('hidden');
});

// Botão de fechar o modal de instruções
const closeManualBtn = document.getElementById('pwa-manual-close');
if (closeManualBtn) {
  closeManualBtn.addEventListener('click', hideManualInstallInstructions);
}

// Inicializa o estado do banner após carregar
window.addEventListener('load', () => {
  if (isInStandaloneMode()) {
    // Já instalado: esconde o banner
    pwaBanner.classList.add('hidden');
  } else {
    // Não instalado: mostra o banner sempre (mesmo sem beforeinstallprompt)
    // Isso garante que o usuário do Redmi veja o botão
    const dismissed = sessionStorage.getItem('pwa-banner-dismissed');
    if (!dismissed) {
      // Mostra após 2 segundos para não ser intrusivo
      setTimeout(() => {
        pwaBanner.classList.remove('hidden');
      }, 2000);
    }
  }
});

// Atualiza evento de dismiss para salvar no sessionStorage
pwaDismissBtn.addEventListener('click', () => {
  pwaBanner.classList.add('hidden');
  sessionStorage.setItem('pwa-banner-dismissed', '1');
}, true);


// --- 7. SERVICE WORKER REGISTRATION ---
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js')
      .then(reg => console.log('Service Worker registrado:', reg.scope))
      .catch(err => console.error('Erro ao registrar Service Worker:', err));
  });
}


// --- 8. INITIALIZATION & LIVE TIMER ---
document.addEventListener('DOMContentLoaded', () => {
  loadState();
  renderProfile();
  renderGrid();

  // Periodic Timer: Update views tick every 5 seconds to simulate live view increases!
  setInterval(() => {
    updateGridLiveViews();
  }, 5000);
});
