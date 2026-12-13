let elements = [];
let filteredElements = [];

// DOM elements
const searchBtn = document.getElementById('searchBtn')
const addBtn = document.getElementById('addBtn');
const MediaModal = document.getElementById('MediaModal');
const cancelBtn = document.getElementById('cancelBtn');
const addMediaForm = document.getElementById('addMediaForm');
const elementsGrid = document.getElementById('elementsGrid');
const searchBox = document.getElementById('searchBox');
const noElements = document.getElementById('noElements');
const mediaName = document.getElementById('mediaName');
const mediaCategory = document.getElementById('mediaCategory');
const mediaProgress = document.getElementById('mediaProgress');
const mediaCompleted = document.getElementById('mediaCompleted');
const mediaDataStarted = document.getElementById('mediaDataStarted');
let ModalCurrentElement = -1
let editingComment = null;
let searchTerm = ''
addBtn.addEventListener('click', openMediaModal);
cancelBtn.addEventListener('click', closeMediaModal);
addMediaForm.addEventListener('submit', addMedia);
searchBtn.addEventListener('click', () => searchMedia(false))
MediaModal.addEventListener('click', (e) => {
  if (e.target === MediaModal) closeMediaModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && MediaModal.classList.contains('active')) {
    closeMediaModal();
  }
});
// Date handler
document.addEventListener('DOMContentLoaded', function () {
  flatpickr("#mediaDataStarted", {
    defaultDate: "today",
    dateFormat: "d-m-Y",
  });
});



// Elements array updates and display updates

// Display all media elements
function displayMedias(elementsToShow = elements) {
  elementsGrid.innerHTML = elementsToShow.length > 0 ? '' : '<div class="no-elements">No elements found.</div>';
  if (!elementsToShow.length > 0) return;
  elementsGrid.append(...elementsToShow.map(el => createCard(el)));
}

// Create a card for each media element
function createCard(el) {
  const card = Object.assign(document.createElement('div'), { className: 'element-card', id: `element-${el.id}` });

  // All info about the media
  const info = Object.assign(document.createElement('div'), { className: 'element-info' });
  const deleteBtn = Object.assign(document.createElement('button'), {
    className: 'deleteElement', textContent: '\u00D7',
    onclick: e => { removeElement(e, el.name), e.stopPropagation() }
  });
  info.append(
    Object.assign(document.createElement('div'), { className: 'element-name', textContent: el.name }),
    Object.assign(document.createElement('div'), { className: `element-category ${el.category}`, textContent: `Type: ${el.category} ` }),
    Object.assign(document.createElement('div'), { className: 'element-progress', textContent: `Progress: ${el.progress} ` }),
    Object.assign(document.createElement('div'), { className: 'element-status', textContent: el.complete == 1 ? 'Completed' : 'Incomplete' }),
    Object.assign(document.createElement('div'), { className: 'element-date', textContent: `Start date: ${el.date}` }),
  );
  info.onclick = function () {
    ModalCurrentElement = elements.findIndex(element => el.id === element.id);
    openMediaModal()
  }

  // Area to add a new comment
  const addCommentArea = Object.assign(document.createElement('div'), { className: 'add-comment-section', id: `add-comment-section-${el.id}`, hidden: true });
  addCommentArea.append(
    Object.assign(document.createElement('textarea'), { id: `elementComment-${el.id}`, placeholder: 'Enter comment' }),
    Object.assign(document.createElement('button'), {
      className: 'commentBtn submitBtn',
      textContent: 'Submit',
      onclick: e => submitComment(el.id, e)
    })
  );
  const showAddCommentBtn = Object.assign(document.createElement('button'), {
    className: 'add-comment-btn', id: `add-comment-btn-${el.id}`, textContent: 'New',
    onclick: e => { toggleAddComment(addCommentArea, e) },
  });

  // Check if there are comments 
  const hasComments = el.comments && el.comments.length > 0;
  const commentContainer = hasComments ? Object.assign(document.createElement('div'), { className: 'comment-container', id: `comments-${el.id}` }) : "No comments";
  const showCommentsBtn = hasComments ? Object.assign(document.createElement('button'), {
    className: 'toggle-comment-button', textContent: 'Hide Comments',
    onclick: e => toggleViewComment(commentContainer, e)
  }) : "";
  // Populate comments 
  if (commentContainer) {
    el.comments.map(comment => {
      const singleComment = Object.assign(document.createElement('div'), { className: 'single-comment', onclick: e => editComment(e, comment) });
      singleComment.append(
        Object.assign(document.createElement('div'), {
          className: 'comment-content', id: `comment-content-${comment.id}`, textContent: comment.text,

        }),
      );
      // Area to edit a comment
      const commentEditArea = Object.assign(document.createElement('div'), { className: "comment-edit-area", id: `comment-edit-area-${comment.id}` });
      commentEditArea.append(
        Object.assign(document.createElement('textarea'), {
          textContent: comment.text, className: 'comment-edit-input', id: `comment-edit-${comment.id}`, style: 'display: none',
          onclick: e => e.stopPropagation()
        }),
        Object.assign(document.createElement('button'), {
          textContent: 'Save', className: 'commentBtn submitBtn', id: `submitBtn-${comment.id}`, style: 'display: none',
          onclick: e => saveEditComment(e, comment.id)
        }),
        Object.assign(document.createElement('button'), {
          textContent: 'Cancel', className: 'commentBtn cancel-btn', id: `cancel-btn-${comment.id}`, style: 'display: none',
          onclick: e => cancelEditComment(e, comment.id)
        }),
        Object.assign(document.createElement('button'), {
          textContent: 'Delete', className: 'commentBtn delete-btn', id: `delete-btn-${comment.id}`, style: 'display: none',
          onclick: e => { e.stopPropagation(); removeComment(e, comment.id); }
        })
      )
      singleComment.append(commentEditArea);
      commentContainer.append(singleComment);
    }
    )
  }

  // Append all to the card
  const commentSection = Object.assign(document.createElement('div'), { className: 'comment-section', textContent: 'Comments: ' });
  commentSection.append(showAddCommentBtn, addCommentArea, showCommentsBtn);
  card.append(deleteBtn, info, commentSection, commentContainer);

  return card;
}

// Search media by name
function searchMedia(previousValue = false) {
  const currentSearchText = document.getElementById('current-search');
  if (elements.length == 0) {
    elementsGrid.innerHTML = '<div class="no-elements">Nothing here yet, add something!</div>';
    currentSearchText.textContent = '';
    searchTerm = ''
    return
  }
  searchTerm = previousValue ? searchTerm : searchBox.value.toLowerCase().trim();
  console.log(previousValue)
  console.log(searchTerm)
  if (searchTerm === '') {
    filteredElements = elements;
    currentSearchText.textContent = '';
  } else {
    filteredElements = elements.filter(element =>
      element.name.toLowerCase().includes(searchTerm)
    );
    currentSearchText.textContent = `Showing results for "${searchTerm}"`
  }
  searchBox.value = "";
  displayMedias(filteredElements);
}

// Insert a new media in the elements array and updates the display after POST ok
function insertElement(item) {
  if (elements.length == 0) {
    console.log(elements.length)
    elementsGrid.innerHTML = '';
  }

  elements.push(item);
  elementsGrid.append(createCard(item))
  if (searchTerm) { searchMedia(true) }
}

// Update an element in the elements array and update its card after PATCH ok
function updateElementDisplay(item) {
  const elementToUpdate = elements.find(el => el.id === item.id);
  if (elementToUpdate) {
    console.log(elementToUpdate);
    elementToUpdate.name = item.name;
    elementToUpdate.category = item.category;
    elementToUpdate.progress = item.progress;
    elementToUpdate.complete = item.complete;
    elementToUpdate.comments = item.comments;
    elementToUpdate.date = item.date;
  }
  const elementCard = document.getElementById(`element-${item.id}`);
  if (elementCard) {
    console.log("Element card found", elementCard)
    elementCard.replaceWith(createCard(item));
  }
}

// Delete an element from the elements array and delete its card after DELETE ok
function deleteElementDisplay(item) {
  const index = elements.findIndex(el => el.id === item.id);
  if (index != -1) {
    elements.splice(index, 1);
  }
  const elementCard = document.getElementById(`element-${item.id}`);
  if (elementCard) {
    elementCard.remove();
  };
  if (elements.length == 0) {
    elementsGrid.innerHTML = '<div class="no-elements">Nothing here yet, add something!</div>';
  }
  if (searchTerm) { console.log("fez"), searchMedia(true) }
}

// Insert a new comment in the elements array and update its card after POST ok
function insertComment(comment) {
  element = elements.find(el => el.id === comment.media_id);
  element.comments.push(comment)
  console.log("element comments", element.comments)
  updateElementDisplay(element);
}

// Update a comment in the elements array and update its card after PATCH ok
function updateCommentDisplay(comment) {
  const index = elements.findIndex(el => el.id === comment.media_id);
  if (index != -1) {
    elements[index].comments.forEach(c => {
      if (c.id == comment.id) {
        c.text = comment.text;
        updateElementDisplay(elements[index]);
        return;
      }
    })
  }
  exitCommentEdit(comment.id);
}

// Delete a comment from the elements array and update its card after DELETE ok
function deleteCommentDisplay(comment) {
  const index = elements.findIndex(el => el.id === comment.media_id);
  if (index != -1) {
    elements[index].comments = elements[index].comments.filter(c => c.id !== comment.id);
  }
  updateElementDisplay(elements[index]);
}

// Changes the comment display back to normal after editing a comment
function exitCommentEdit(commentId) {
  document.getElementById(`comment-content-${commentId}`).style.display = 'block';
  document.getElementById(`comment-edit-${commentId}`).style.display = 'none';
  document.getElementById(`submitBtn-${commentId}`).style.display = 'none';
  document.getElementById(`cancel-btn-${commentId}`).style.display = 'none';
  document.getElementById(`delete-btn-${commentId}`).style.display = 'none';


  editingComment = null;
}


// Buttons

function openMediaModal() {
  if (ModalCurrentElement != -1) {
    document.getElementById('submitBtn').innerText = "Update";
    addMediaForm.removeEventListener('submit', addMedia);
    addMediaForm.addEventListener('submit', updateElement);
    mediaName.value = elements[ModalCurrentElement].name;
    mediaProgress.value = elements[ModalCurrentElement].progress;
    mediaDataStarted.value = elements[ModalCurrentElement].date;
  }
  else {
    document.getElementById('submitBtn').innerText = "Add";
    addMediaForm.removeEventListener('submit', updateElement);
    addMediaForm.addEventListener('submit', addMedia);
    mediaName.value = '';
    mediaProgress.value = "0";
  }
  MediaModal.classList.add('active');
  mediaName.focus();
}

function closeMediaModal() {
  ModalCurrentElement = -1
  MediaModal.classList.remove('active');
}

// Call to POST media
function addMedia(e) {
  e.preventDefault();

  const newElement = {
    name: mediaName.value,
    category: mediaCategory.value,
    progress: mediaProgress.value,
    complete: mediaCompleted.checked ? 1 : 0,
    comments: '',
    date: mediaDataStarted.value,
  };
  if (!newElement.name || !newElement.category) {
    alert('Please fill in all required fields');
    return;
  } else if (isNaN(newElement.progress) || isNaN(newElement.progress)) {
    alert("Quantidade e valor precisam ser números!");
  } else {
    postMedia(newElement);
    closeMediaModal();
  }
}

// Call to PATCH media
function updateElement(e) {
  e.preventDefault();

  const newElement = {
    id: elements[ModalCurrentElement].id,
    name: mediaName.value,
    category: mediaCategory.value,
    progress: mediaProgress.value,
    complete: mediaCompleted.checked ? 1 : 0,
    comments: elements[ModalCurrentElement].comments,
    date: mediaDataStarted.value,
  };

  if (!newElement.name || !newElement.category) {
    alert('Please fill in all required fields');
    return;
  } else if (isNaN(newElement.progress) || isNaN(newElement.complete)) {
    alert("Quantidade e valor precisam ser números!");
  } else {
    patchMedia(newElement);
    closeMediaModal();
  }
}

// Call to POST comment
function submitComment(id, e) {
  e.stopPropagation();


  const commentInput = document.getElementById(`elementComment-${id}`);
  const comment = {
    media_id: id,
    text: String(commentInput.value.trim()),
  }
  toggleAddComment(e.target.parentElement, e)
  if (comment.text != '') {
    postComment(comment);
  }
}

// call to PATCH comment
function saveEditComment(e, commentId) {
  e.stopPropagation();

  const textarea = document.getElementById(`comment-edit-${commentId}`);
  const newText = textarea.value.trim();

  if (!newText) {
    alert('Comment cannot be empty');
    return;
  }
  patchComment({ id: commentId, text: newText });
}

function toggleViewComment(commentDiv, e) {
  e.stopPropagation();
  commentDiv.hidden = !commentDiv.hidden;
  e.target.textContent = commentDiv.hidden ? 'View Comments' : 'Hide Comments';
}

function toggleAddComment(commentDiv, e) {
  e.stopPropagation();
  commentDiv.hidden = !commentDiv.hidden;
  commentDiv.firstElementChild.value = ''
  if (!commentDiv.hidden) {
    commentDiv.clickHandler = (event) => {
      if (!event.target.closest(`#${commentDiv.id}`)) {
        toggleAddComment(commentDiv, event)
      }
    }
    console.log("adding listener to", commentDiv.id);
    document.addEventListener('click', commentDiv.clickHandler, true)
  }
  else if (commentDiv.clickHandler) {
    console.log("removing listener from", commentDiv.id);
    document.removeEventListener('click', commentDiv.clickHandler, true)
    commentDiv.clickHandler = null;
  }
}

// Call to DELETE media
const removeElement = (e, element) => {
  e.stopPropagation();
  deleteMedia(element)
}

// Call to DELETE comment
const removeComment = (e, commentID) => {
  cancelEditComment(e, commentID)
  deleteComment(commentID)
}

function editComment(e, comment) {
  e.stopPropagation();

  if (editingComment) {
    cancelEditComment(e, editingComment.commentId);
  }

  const clickHandler = (e) => {
    if (!e.target.closest(`#comment-edit-area-${comment.id}`)) {
      cancelEditComment(e, editingComment.commentId);
    }
  }
  editingComment = { commentId: comment.id, text: comment.text, clickHandler: clickHandler };

  console.log("adding listener", comment.id);
  document.addEventListener('click', editingComment.clickHandler, true)

  document.getElementById(`comment-content-${comment.id}`).style.display = 'none';

  const textarea = document.getElementById(`comment-edit-${comment.id}`);
  textarea.style.display = 'block';
  textarea.focus();

  document.getElementById(`submitBtn-${comment.id}`).style.display = 'inline-block';
  document.getElementById(`cancel-btn-${comment.id}`).style.display = 'inline-block';
  document.getElementById(`delete-btn-${comment.id}`).style.display = 'inline-block';


}

function cancelEditComment(e, commentId) {
  e.stopPropagation();
  document.removeEventListener('click', editingComment.clickHandler, true);
  const textarea = document.getElementById(`comment-edit-${commentId}`);
  textarea.value = editingComment.text;
  exitCommentEdit(commentId);
}


// API calls

// GET /medias
async function getMedias() {
  try {
    let response = await fetch('http://127.0.0.1:5000/medias', {
      method: 'get',
    });

    if (!response.ok) {
      throw new Error('Error:' + response.statusText);
    }

    let data = await response.json();
    console.log("medias", data.medias.length)
    if (data.medias.length > 0) {
      data.medias.forEach(item => { console.log("foi"), insertElement(item); });
    }
    else {
      elementsGrid.innerHTML = '<div class="no-elements">Nothing here yet, add something!</div>';

    }
  }
  catch (error) {
    console.error('Error:', error);
  }
}

// POST /media
async function postMedia(item) {
  try {
    const formData = new FormData();
    Object.entries(item).forEach(([key, value]) => {
      formData.append(key, value);
    });

    let response = await fetch('http://127.0.0.1:5000/media', {
      method: 'post',
      body: formData
    });

    if (!response.ok) {
      throw new Error('Error:' + response.statusText);
    }

    let data = await response.json();
    insertElement(data);
  }
  catch (error) {
    console.error('Error:', error);
  }
}

// PATCH /media
async function patchMedia(item) {
  try {
    const formData = new FormData();
    Object.entries(item).forEach(([key, value]) => {
      formData.append(key, value);
    });

    let response = await fetch('http://127.0.0.1:5000/media?id=' + item.id, {
      method: 'patch',
      body: formData
    });

    if (!response.ok) {
      throw new Error('Error:' + response.statusText);
    }

    updateElementDisplay(item);
  }
  catch (error) {
    console.error('Error:', error);
  }
}

// DELETE /media
async function deleteMedia(item) {
  try {
    let response = await fetch('http://127.0.0.1:5000/media?name=' + item, {
      method: 'delete'
    });

    if (!response.ok) {
      throw new Error('Error:' + response.statusText);
    }

    let data = await response.json();
    deleteElementDisplay(data.media);
  }
  catch (error) {
    console.error('Error:', error);
  }
}

// POST /comment
async function postComment(comment) {
  try {
    const formData = new FormData();
    Object.entries(comment).forEach(([key, value]) => {
      formData.append(key, value);
    });

    let response = await fetch('http://127.0.0.1:5000/comment', {
      method: 'post',
      body: formData
    });

    if (!response.ok) {
      throw new Error('Error:' + response.statusText);
    }

    let data = await response.json();
    insertComment(data.comment);
  }
  catch (error) {
    console.error('Error:', error);
  }
}

// PATCH /comment
async function patchComment(comment) {
  try {
    const formData = new FormData();
    Object.entries(comment).forEach(([key, value]) => {
      formData.append(key, value);
    });

    let response = await fetch('http://127.0.0.1:5000/comment', {
      method: 'patch',
      body: formData
    });

    if (!response.ok) {
      throw new Error('Error:' + response.statusText);
    }

    let data = await response.json();
    updateCommentDisplay(data);
  }
  catch (error) {
    console.error('Error:', error);
  }
}

// DELETE /comment
async function deleteComment(id) {
  try {
    let response = await fetch(`http://127.0.0.1:5000/comment?id=${id}`, {
      method: 'delete',
    });

    console.log(response);
    if (!response.ok) {
      throw new Error('Error:' + response.statusText);
    }

    let data = await response.json();
    deleteCommentDisplay(data.comment);
  }
  catch (error) {
    console.error('Error:', error);
  }
}
//523

// Initial load
getMedias();




