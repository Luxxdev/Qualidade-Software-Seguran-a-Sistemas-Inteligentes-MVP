const API_URL = 'http://127.0.0.1:5000';

// Model features, in the same order and with the same numeric codes used by the model
const FEATURES = [
  'age', 'gender', 'driving_experience', 'education', 'income',
  'credit_score', 'vehicle_ownership', 'vehicle_year', 'married', 'children',
  'annual_mileage', 'vehicle_type', 'speeding_violations', 'duis', 'past_accidents',
];

// Labels to show the numeric codes as text on the cards
const LABELS = {
  age: ['16-25', '26-39', '40-64', '65+'],
  gender: ['Female', 'Male'],
  driving_experience: ['0-9 years', '10-19 years', '20-29 years', '30+ years'],
  income: ['Poverty', 'Working class', 'Middle class', 'Upper class'],
  vehicle_type: ['Sedan', 'Sports car'],
};

let elements = [];
let filteredElements = [];
let searchTerm = '';

// DOM elements
const searchBtn = document.getElementById('searchBtn');
const addBtn = document.getElementById('addBtn');
const ClaimModal = document.getElementById('ClaimModal');
const cancelBtn = document.getElementById('cancelBtn');
const addClaimForm = document.getElementById('addClaimForm');
const elementsGrid = document.getElementById('elementsGrid');
const searchBox = document.getElementById('searchBox');
const claimName = document.getElementById('name');

addBtn.addEventListener('click', openClaimModal);
cancelBtn.addEventListener('click', closeClaimModal);
addClaimForm.addEventListener('submit', addClaim);
searchBtn.addEventListener('click', () => searchClaims(false));
ClaimModal.addEventListener('click', (e) => {
  if (e.target === ClaimModal) closeClaimModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && ClaimModal.classList.contains('active')) {
    closeClaimModal();
  }
});


// Elements array updates and display updates

// Display all records
function displayClaims(elementsToShow = elements) {
  elementsGrid.innerHTML = elementsToShow.length > 0 ? '' : '<div class="no-elements">No records found.</div>';
  if (!elementsToShow.length > 0) return;
  elementsGrid.append(...elementsToShow.map(el => createCard(el)));
}

// Create a card for each record, with the predicted outcome
function createCard(el) {
  const card = Object.assign(document.createElement('div'), { className: 'element-card', id: `element-${el.id}` });

  const deleteBtn = Object.assign(document.createElement('button'), {
    className: 'deleteElement', textContent: '×',
    onclick: e => { removeElement(e, el.name) }
  });

  const isClaim = el.outcome == 1;
  const info = Object.assign(document.createElement('div'), { className: 'element-info' });
  info.append(
    Object.assign(document.createElement('div'), { className: 'element-name', textContent: el.name }),
    Object.assign(document.createElement('div'), {
      className: `element-outcome ${isClaim ? 'claim' : 'no-claim'}`,
      textContent: isClaim ? 'Claim' : 'No claim'
    }),
    Object.assign(document.createElement('div'), { className: 'element-detail', textContent: `Age: ${LABELS.age[el.age]} | ${LABELS.gender[el.gender]}` }),
    Object.assign(document.createElement('div'), { className: 'element-detail', textContent: `Driving experience: ${LABELS.driving_experience[el.driving_experience]}` }),
    Object.assign(document.createElement('div'), { className: 'element-detail', textContent: `Income: ${LABELS.income[el.income]}` }),
    Object.assign(document.createElement('div'), { className: 'element-detail', textContent: `Vehicle: ${LABELS.vehicle_type[el.vehicle_type]}` }),
    Object.assign(document.createElement('div'), {
      className: 'element-detail',
      textContent: `Speeding: ${el.speeding_violations} | DUIs: ${el.duis} | Accidents: ${el.past_accidents}`
    }),
    Object.assign(document.createElement('div'), { className: 'element-date', textContent: `Date: ${el.date}` }),
  );

  card.append(deleteBtn, info);
  return card;
}

// Search records by name
function searchClaims(previousValue = false) {
  const currentSearchText = document.getElementById('current-search');
  if (elements.length == 0) {
    elementsGrid.innerHTML = '<div class="no-elements">Nothing here yet, make a prediction!</div>';
    currentSearchText.textContent = '';
    searchTerm = '';
    return;
  }
  searchTerm = previousValue ? searchTerm : searchBox.value.toLowerCase().trim();
  if (searchTerm === '') {
    filteredElements = elements;
    currentSearchText.textContent = '';
  } else {
    filteredElements = elements.filter(element =>
      element.name.toLowerCase().includes(searchTerm)
    );
    currentSearchText.textContent = `Showing results for "${searchTerm}"`;
  }
  searchBox.value = '';
  displayClaims(filteredElements);
}

// Insert a new record in the elements array and update the display after POST ok
function insertElement(item) {
  if (elements.length == 0) {
    elementsGrid.innerHTML = '';
  }

  elements.push(item);
  elementsGrid.append(createCard(item));
  if (searchTerm) { searchClaims(true); }
}

// Delete a record from the elements array and delete its card after DELETE ok
function deleteElementDisplay(item) {
  const index = elements.findIndex(el => el.id === item.id);
  if (index != -1) {
    elements.splice(index, 1);
  }
  const elementCard = document.getElementById(`element-${item.id}`);
  if (elementCard) {
    elementCard.remove();
  }
  if (elements.length == 0) {
    elementsGrid.innerHTML = '<div class="no-elements">Nothing here yet, make a prediction!</div>';
  }
  if (searchTerm) { searchClaims(true); }
}


// Buttons

function openClaimModal() {
  addClaimForm.reset();
  ClaimModal.classList.add('active');
  claimName.focus();
}

function closeClaimModal() {
  ClaimModal.classList.remove('active');
}

// Call to POST claim
function addClaim(e) {
  e.preventDefault();

  const newElement = { name: claimName.value.trim() };
  FEATURES.forEach(feature => {
    newElement[feature] = document.getElementById(feature).value;
  });

  if (!newElement.name) {
    alert('Please enter a name or label');
    return;
  }
  postClaim(newElement);
  closeClaimModal();
}

// Call to DELETE claim
const removeElement = (e, name) => {
  e.stopPropagation();
  deleteClaim(name);
};


// API calls

// Shows the API error message, if there is one
async function showApiError(response) {
  try {
    const data = await response.json();
    alert(data.message || 'Invalid data, please check the fields.');
  } catch {
    alert('Error: ' + response.statusText);
  }
}

// GET /claims
async function getClaims() {
  try {
    let response = await fetch(`${API_URL}/claims`, {
      method: 'get',
    });

    if (!response.ok) {
      throw new Error('Error:' + response.statusText);
    }

    let data = await response.json();
    if (data.claims.length > 0) {
      data.claims.forEach(item => insertElement(item));
    }
    else {
      elementsGrid.innerHTML = '<div class="no-elements">Nothing here yet, make a prediction!</div>';
    }
  }
  catch (error) {
    console.error('Error:', error);
  }
}

// POST /claim
async function postClaim(item) {
  try {
    const formData = new FormData();
    Object.entries(item).forEach(([key, value]) => {
      formData.append(key, value);
    });

    let response = await fetch(`${API_URL}/claim`, {
      method: 'post',
      body: formData
    });

    if (!response.ok) {
      await showApiError(response);
      return;
    }

    let data = await response.json();
    insertElement(data);
  }
  catch (error) {
    console.error('Error:', error);
  }
}

// DELETE /claim
async function deleteClaim(name) {
  try {
    let response = await fetch(`${API_URL}/claim?name=${encodeURIComponent(name)}`, {
      method: 'delete'
    });

    if (!response.ok) {
      await showApiError(response);
      return;
    }

    let data = await response.json();
    deleteElementDisplay(data.claim);
  }
  catch (error) {
    console.error('Error:', error);
  }
}

// Initial load
getClaims();
