const POSTS_KEY = "socialAppPosts";
const currentUser = JSON.parse(localStorage.getItem("socialAppLoggedInUser"));

const postsContainer = document.getElementById("postsContainer");
const postText = document.getElementById("postText");
const postImage = document.getElementById("postImage");
const searchBar = document.getElementById("searchBar");

let posts = JSON.parse(localStorage.getItem(POSTS_KEY)) || [];

function createPost() {
  const text = postText.value.trim();
  const imageFile = postImage.files[0];

  if (!text && !imageFile) {
    alert("Cannot create an empty post!");
    return;
  }

  if (imageFile) {
    const reader = new FileReader();
    reader.onload = function (e) {
      const newPost = {
        id: Date.now(),
        user: currentUser.name,
        text,
        image: e.target.result,
        timestamp: new Date().toISOString(),
        likes: 0,
        likedByCurrentUser: false,
      };
      posts.unshift(newPost);
      savePosts();
      renderPosts();
    };
    reader.readAsDataURL(imageFile);
  } else {
    const newPost = {
      id: Date.now(),
      user: currentUser.name,
      text,
      image: null,
      timestamp: new Date().toISOString(),
      likes: 0,
      likedByCurrentUser: false,
    };
    posts.unshift(newPost);
    savePosts();
    renderPosts();
  }

  postText.value = "";
  postImage.value = "";
}

function renderPosts(filteredPosts = null) {
  const data = filteredPosts || posts;
  postsContainer.innerHTML = "";

  data.forEach((post) => {
    const postEl = document.createElement("div");
    postEl.classList.add(
      "bg-white",
      "p-5",
      "rounded-xl",
      "shadow-lg",
      "border",
      "border-gray-200",
      "dark:bg-gray-800",
      "dark:border-gray-700"
    );
    postEl.dataset.id = post.id;

    postEl.innerHTML = `
    <div class="flex items-center justify-between mb-3">
        <div class="flex items-center space-x-3">
            <div class="h-10 w-10 bg-gray-200 rounded-full"></div>
            <div>
                <p class="font-semibold text-gray-900 dark:text-gray-200">${
                  post.user
                }</p>
                <p class="text-xs text-gray-500">${formatDate(
                  post.timestamp
                )}</p>
            </div>
        </div>

        <!-- Show edit button only for owner -->
        ${
          post.user === currentUser.name
            ? `
        <button onclick="editPost(${post.id})" class="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none"
                viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M15.232 5.232l3.536 3.536M4 20h4l12-12-4-4-12 12v4z" />
            </svg>
        </button>
        `
            : ""
        }
    </div>

    <p class="text-gray-700 mb-4 dark:text-gray-200">${post.text}</p>

    ${
      post.image
        ? `<img src="${post.image}" class="w-full rounded-xl mb-4" />`
        : ""
    }

    <div class="flex justify-between items-center border-t dark:border-gray-500 pt-3">
        
        <!-- Like button always visible -->
        <button onclick="toggleLike(${post.id})"
            class="flex items-center space-x-1 text-blue-500 hover:text-blue-700 transition">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5"
                viewBox="0 0 20 20" fill="${
                  post.likedByCurrentUser ? "red" : "currentColor"
                }">
                <path d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"/>
            </svg>
            <span class="font-medium">${post.likes} Likes</span>
        </button>

        <!-- Show delete only for owner -->
        ${
          post.user === currentUser.name
            ? `
        <button onclick="deletePost(${post.id})"
            class="text-red-500 hover:text-red-700 text-sm font-medium">
            Delete
        </button>
        `
            : ""
        }
    </div>
`;

    postsContainer.appendChild(postEl);
  });
}

function toggleLike(postId) {
  const post = posts.find((p) => p.id === postId);
  if (!post) return;

  if (post.likedByCurrentUser) {
    post.likes--;
    post.likedByCurrentUser = false;
  } else {
    post.likes++;
    post.likedByCurrentUser = true;
  }
  savePosts();
  renderPosts();
}

let editingPostId = null;

const editModal = document.getElementById("editModal");
const editPostText = document.getElementById("editPostText");
const editPostImage = document.getElementById("editPostImage");
const cancelEdit = document.getElementById("cancelEdit");
const saveEdit = document.getElementById("saveEdit");

function editPost(postId) {
  const post = posts.find((p) => p.id === postId);
  if (!post) return;

  editingPostId = postId;
  editPostText.value = post.text;
  editPostImage.value = "";
  editModal.classList.remove("hidden");
}

cancelEdit.addEventListener("click", () => {
  editModal.classList.add("hidden");
  editingPostId = null;
  editPostImage.value = "";
});

saveEdit.addEventListener("click", () => {
  const post = posts.find((p) => p.id === editingPostId);
  if (!post) return;

  post.text = editPostText.value.trim();

  const newImageFile = editPostImage.files[0];
  if (newImageFile) {
    const reader = new FileReader();
    reader.onload = function (e) {
      post.image = e.target.result;
      savePosts();
      renderPosts();
      closeModal();
    };
    reader.readAsDataURL(newImageFile);
  } else {
    savePosts();
    renderPosts();
    closeModal();
  }
});

function closeModal() {
  editModal.classList.add("hidden");
  editingPostId = null;
  editPostImage.value = "";
}

function deletePost(postId) {
  if (!confirm("Are you sure you want to delete this post?")) return;
  posts = posts.filter((p) => p.id !== postId);
  savePosts();
  renderPosts();
}

function savePosts() {
  localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
}

function formatDate(timestamp) {
  const date = new Date(timestamp);
  return date.toLocaleString();
}

searchBar.addEventListener("input", () => {
  const term = searchBar.value.toLowerCase();
  const filtered = posts.filter((p) => p.text.toLowerCase().includes(term));
  renderPosts(filtered);
});

function filterLatest() {
  posts.sort((a, b) => b.id - a.id);
  renderPosts();
}

function filterOldest() {
  posts.sort((a, b) => a.id - b.id);
  renderPosts();
}

function filterLikes() {
  posts.sort((a, b) => b.likes - a.likes);
  renderPosts();
}

renderPosts();

function signOut() {
  localStorage.removeItem("socialAppLoggedInUser");
  window.location.href = "/login/login.html";
}
