'use strict';



const form = document.querySelector('.form');
const containerWorkouts = document.querySelector('.workouts');
const inputType = document.querySelector('.form__input--type');
const inputDistance = document.querySelector('.form__input--distance');
const inputDuration = document.querySelector('.form__input--duration');
const inputCadence = document.querySelector('.form__input--cadence');
const inputElevation = document.querySelector('.form__input--elevation');

let map;
let mapEvent;


class Workout {
  date = new Date();
  id = crypto.randomUUID();

  constructor(coords,distance,duration){
    this.coords = coords; // [lat,lng]
    this.distance = distance; // in km
    this.duration = duration; // in min
  }

  _setDescription(){
    // prettier-ignore
const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
this.description = `${this.type[0].toUpperCase()}${this.type.slice(1)} on ${months[this.date.getMonth()]} ${this.date.getDate()}`;
  }

  click() {
    this.clicks++;
  }
}

class Running extends Workout {
  type = 'running';
  constructor(coords,distance,duration,cadence){
    super(coords,distance,duration);
    this.cadence = cadence;
    this.calcPace();
    this._setDescription();
  }

  calcPace(){
    // min/km
    this.pace = this.duration / this.distance;
    return this.pace;
  }
}
class Cycling extends Workout {
  type = 'cycling';
  constructor(coords,distance,duration,elevationGain){
    super(coords,distance,duration);
    this.elevationGain = elevationGain;
    this.calcSpeed();
    this._setDescription();
  }

  calcSpeed(){
    this.speed = this.distance / (this.duration / 60);
    return this.speed;
  }
}

const run1 = new Running([39,-12],5.2,24,178);
const cycling1 = new Cycling([39,-12],27,95,523);

////////////////////////////////////////////
// Application
class App {
  #map;
  #mapZoomLevel = 13;
  #mapEvent;
  #workouts = [];

  constructor(){
    // Get user's position
    this._getPosition();
    //Get data from local storage
    this._getLocalStorage();
    //Attach event handlers
    form.addEventListener('submit',this._newWorkout.bind(this));
    inputType.addEventListener('change',this._toggleElevationField);
    containerWorkouts.addEventListener('click',this._moveToPopup.bind(this));
    document.addEventListener('change', this._sortWorkouts.bind(this));


  }

  _getPosition(){
    if(navigator.geolocation)
{
navigator.geolocation.getCurrentPosition(this._loadMap.bind(this),function(){
  alert('Could not get your position')
})
}
  }

  _loadMap(position) {
  const {latitude} = position.coords;
  const {longitude} = position.coords;

  const coords = [latitude,longitude];
 this.#map = L.map('map').setView(coords, this.#mapZoomLevel);


L.tileLayer('https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; OpenStreetMap contributors, Humanitarian OpenStreetMap Team'
}).addTo(this.#map);

//Handling clicks on map
    this.#map.on('click',this._showForm.bind(this));

     this.#workouts.forEach(work => {
    this._renderWorkoutMarker(work);
  })
  }
  _showForm(mapE){
    this.#mapEvent = mapE;
     form.classList.remove('hidden');
     inputDistance.focus();
  }

  _hideForm(){
    //clear input fields
    inputDistance.value = inputDuration.value = inputCadence.value = inputElevation.value = '';

    form.style.display = 'none';
    form.classList.add('hidden');
    setTimeout(() => (form.style.display = 'grid'),1000);
  }

  _toggleElevationField(){
    inputElevation.closest('.form__row').classList.toggle('form__row--hidden');
  inputCadence.closest('.form__row').classList.toggle('form__row--hidden');
  }

  _newWorkout(e){
    const validInputs = (...inputs) => inputs.every(inp => Number.isFinite(inp));

    const allPositive = (...inputs) => inputs.every(inp => inp > 0)
    e.preventDefault();

    // Get Data from form
    const type = inputType.value;
    const distance = +inputDistance.value;
    const duration = +inputDuration.value;
    const {lat,lng} = this.#mapEvent.latlng;
    let workout;
    // Check if data is valid

    // If activity running/cycling,create running/cycling object
    if(type === 'running'){
      const cadence = +inputCadence.value;
      //Check if valid
      // if(!Number.isFinite(distance) ||
      // !Number.isFinite(duration)
      // || !Number.isFinite(cadence))
      if(!validInputs(distance,duration,cadence) || !allPositive(distance,duration,cadence))
      {
      return alert('Inputs have to be positive numbers!')

    }
    workout = new Running([lat,lng],distance,duration,cadence);
  }
    else{
      const elevation = +inputElevation.value;
      if(!validInputs(distance,duration,elevation) || !allPositive(distance,duration))
      {
      return alert('Inputs have to be positive numbers!')
    }
      workout = new Cycling([lat,lng],distance,duration,elevation);
    }
    // add new object to workout array
      this.#workouts.push(workout);

    // render workout on map as marker
    this._renderWorkoutMarker(workout);
    // Render workout on map as marker

    // Render workout on list
    this._renderWorkout(workout);

    //hide form + clear input fields
    this._hideForm();

    //Set local stroage to all workouts
    this._setLocalStorage();
  }

  _renderWorkoutMarker(workout){
     const marker = L.marker(workout.coords).addTo(this.#map)
    .bindPopup(L.popup({maxWidth:250,
      minWidth:100,
      autoClose:false,
      closeOnClick:false,
      className:`${workout.type}-popup`,
    }))
    .setPopupContent(`${workout.type === 'running' ? '🏃‍♂️' : '🚴‍♀️'} ${workout.description}`)
    .openPopup();
    workout.marker = marker;
  }
  _renderWorkout(workout){
  let html = `
  <li class="workout workout--${workout.type}" data-id="${workout.id}">
        <div class="workout__header">
<h2 class="workout__title">${workout.description}</h2>
<button class="workout__delete">✕</button>
</div>
        <div class="workout__details">
          <span class="workout__icon">${workout.type === 'running' ? '🏃‍♂️' : '🚴‍♀️'}</span>
          <span class="workout__value">${workout.distance}</span>
          <span class="workout__unit">km</span>
        </div>
        <div class="workout__details">
          <span class="workout__icon">⏱</span>
          <span class="workout__value">${workout.duration}</span>
          <span class="workout__unit">min</span>
        </div>
        `;

        if(workout.type === 'running')
          html += ` <div class="workout__details">
          <span class="workout__icon">⚡️</span>
          <span class="workout__value">${workout.pace.toFixed(1)}</span>
          <span class="workout__unit">min/km</span>
        </div>
        <div class="workout__details">
          <span class="workout__icon">🦶🏼</span>
          <span class="workout__value">${workout.cadence}</span>
          <span class="workout__unit">spm</span>
        </div>
      </li>
      `;

      if(workout.type === 'cycling')
      {html += `
        <div class="workout__details">
          <span class="workout__icon">⚡️</span>
          <span class="workout__value">${workout.speed.toFixed(1)}</span>
          <span class="workout__unit">km/h</span>
        </div>
        <div class="workout__details">
          <span class="workout__icon">⛰</span>
          <span class="workout__value">${workout.elevationGain}</span>
          <span class="workout__unit">m</span>
        </div>
      </li>
      `;
      }
      form.insertAdjacentHTML('afterend',html);
}

_moveToPopup(e){
  const workoutEl = e.target.closest('.workout');
  //Check if delete button was clicked
  if(e.target.classList.contains('workout__delete')){
    this._deleteWorkout(e);
    return;
  }

  if(!workoutEl)
    return;
  console.log(workoutEl);

  const workout = this.#workouts.find(work => work.id === workoutEl.dataset.id);


  this.#map.setView(workout.coords,this.#mapZoomLevel,{animate:true,pan:{duration:1}});
  //  workout.click();
}

_deleteWorkout(e){
  const confirmed = confirm('Are you sure you want to delete this workout?');

  if(!confirmed){
    return;
  }
  const workoutEl = e.target.closest('.workout');
  const workoutId = workoutEl.dataset.id;
  const workout = this.#workouts.find(work => work.id === workoutId);
  if(workout.marker){
    this.#map.removeLayer(workout.marker);
  }

  this.#workouts = this.#workouts.filter(work => work.id !== workoutId);
  workoutEl.remove();
  this._setLocalStorage();
  alert('Your workout has been deleted');
}


_setLocalStorage(){
  const workoutsToSave = this.#workouts.map(workout => {
    const {marker, ...workoutWithoutMarker} = workout;
    return workoutWithoutMarker;
  });

  localStorage.setItem('workouts', JSON.stringify(workoutsToSave));
}

_sortWorkouts(e){
  if(!e.target.classList.contains('sort-select')) return;
  const sortValue = e.target.value;

  document.querySelectorAll('.workout').forEach(workout=> workout.remove());

  this._sortWorkoutsArray(sortValue);

  this.#workouts.forEach(work => this._renderWorkout(work));

}

_sortWorkoutsArray(sortValue){
  switch(sortValue){
    case 'date-newest':
      this.#workouts.sort((a,b) => new Date(a.date) - new Date(b.date));
      break;
    case 'date-oldest':
      this.#workouts.sort((a,b) => new Date(b.date) - new Date(a.date));
      break;
    case 'distance-longest':
      this.#workouts.sort((a,b) => a.distance - b.distance);
      break;
    case 'distance-shortest':
      this.#workouts.sort((a,b) => b.distance - a.distance);
      break;
    case 'duration-longest':
      this.#workouts.sort((a,b) => a.duration - b.duration);
      break;
    case 'duration-shortest':
      this.#workouts.sort((a,b) => b.duration - a.duration);
      break;
  }
}

_getLocalStorage(){
  const data = JSON.parse(localStorage.getItem('workouts'));


  if(!data) return;

  this.#workouts = data;

  this.#workouts.forEach(work => {
    this._renderWorkout(work);
  })
}



reset() {
  localStorage.removeItem('workouts');
  location.reload();
}

}

const app = new App();




