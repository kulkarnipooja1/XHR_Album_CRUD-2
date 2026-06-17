const cl = console.log;

const spinner = document.getElementById('spinner');
const albumForm = document.getElementById('albumForm');
const albumContainer = document.getElementById('albumContainer');

const titleControl = document.getElementById('title');
const bodyControl = document.getElementById('body');
const userIdControl = document.getElementById('userId');

const addBtn = document.getElementById('addBtn');
const updateBtn = document.getElementById('updateBtn');

const BASE_URL = 'https://jsonplaceholder.typicode.com';
const ALBUM_URL = `${BASE_URL}/albums`;

let albumArr = [];


function onSpinner(){
    spinner.classList.remove('d-none');
}

function offSpinner(){
    spinner.classList.add('d-none');
}

function snackbar(msg, icon){

    Swal.fire({
        title: msg,
        icon: icon,
        timer: 2000,
        showConfirmButton: false
    });
}


// GET ALBUMS
function fetchAlbums(){
    onSpinner();

    let xhr = new XMLHttpRequest();
    xhr.open('GET', ALBUM_URL, true);
    xhr.send();
    xhr.onload = function () {
        offSpinner();

        if (xhr.status >= 200 && xhr.status < 300){

            albumArr = JSON.parse(xhr.responseText);
            createAlbumList([...albumArr].reverse());
           // snackbar('Albums Loaded Successfully','success');
        }
    };
}
fetchAlbums();


function createAlbumList(arr){

    let result = '';

    arr.forEach((album, i) =>{

        result += `
        <div class="col-md-3 mb-4" id="${album.id}">
            <div class="card h-100">

                <div class="card-header  text-white">
                    <h5 >
                        Album ${arr.length - i}
                    </h5>
                </div>

                <div class="card-body">

                    <p>
                        <strong>User ID :</strong>
                        ${album.userId}
                    </p>

                    <p>
                        <strong>Title :</strong>
                        ${album.title}
                    </p>
                </div>

                <div class="card-footer  d-flex justify-content-between">
                    <i onclick="onEdit(this)" 
                       class="fa-regular fa-pen-to-square text-primary ">
                    </i>
                    <i onclick="onRemove(this)"
                       class="fa-solid fa-trash text-danger">
                    </i>
                </div>				
            </div>
        </div>`;
    });
    albumContainer.innerHTML = result;
}

// ADD ALBUM
function onSubmitHandler(e){
    e.preventDefault();

    let newAlbum = {
        userId: userIdControl.value,
        title: titleControl.value
    };
    onSpinner();

    let xhr = new XMLHttpRequest();
    xhr.open('POST', ALBUM_URL, true);
    xhr.setRequestHeader('Content-Type','application/json');
    xhr.send(JSON.stringify(newAlbum));
    xhr.onload = function (){
       offSpinner();

        if (xhr.status >= 200 && xhr.status < 300){

            let res = JSON.parse(xhr.responseText);
            createNewAlbum(newAlbum,res);
            snackbar(`Album ID ${res.id} Added Successfully`,'success');
        }
    };
}

function createNewAlbum(album,res){

    let div = document.createElement('div');
    div.className = 'col-md-3 mb-4';
    div.id = res.id;

    div.innerHTML = `
        <div class="card h-100">
            <div class="card-header text-white">
                <h5 > Album ${albumArr.length + 1}</h5>
            </div>

            <div class="card-body">
                <p>
                    <strong>User ID :</strong>
                    ${album.userId}
                </p>
                <p>
                    <strong>Title :</strong>
                    ${album.title}
                </p>
            </div>

            <div class="card-footer  d-flex justify-content-between">
                <i onclick="onEdit(this)"
                   class="fa-regular fa-pen-to-square text-primary ">
                </i>
                <i onclick="onRemove(this)"
                   class="fa-solid fa-trash text-danger">
                </i>
            </div>

        </div>`;
    albumContainer.prepend(div);
    albumForm.reset();
}

function onEdit(ele){

    let editId = ele.closest('.col-md-3').id;
    localStorage.setItem('editId', editId);
    onSpinner();

    let xhr = new XMLHttpRequest();
    xhr.open('GET',`${ALBUM_URL}/${editId}`,true);
    xhr.send();
    xhr.onload = function(){
        offSpinner();

        if(xhr.status >= 200 && xhr.status < 300){
            let album = JSON.parse(xhr.responseText);

            titleControl.value = album.title;
            userIdControl.value = album.userId;

            addBtn.classList.add('d-none');
            updateBtn.classList.remove('d-none');

            albumForm.scrollIntoView({
                behavior : 'smooth'
            });
        }
    };
}

function onUpdateHandler(){
    let updateId = localStorage.getItem('editId');

    let updateObj = {
        id : updateId,
        userId : userIdControl.value,
        title : titleControl.value
    };
    onSpinner();

    let xhr = new XMLHttpRequest();
    xhr.open('PATCH',`${ALBUM_URL}/${updateId}`,true);
    xhr.setRequestHeader('Content-Type','application/json');
    xhr.send(JSON.stringify(updateObj));
    xhr.onload = function(){
        offSpinner();

        if(xhr.status >= 200 && xhr.status < 300){

            let card = document.getElementById(updateId);
            card.querySelector('.card-body').innerHTML = `
                <p>
                    <strong>User ID :</strong>
                    ${updateObj.userId}
                </p>

                <p>
                    <strong>Title :</strong>
                    ${updateObj.title}
                </p> `;
            albumForm.reset();

            addBtn.classList.remove('d-none');
            updateBtn.classList.add('d-none');

            card.scrollIntoView({
                behavior:'smooth',
                block:'center'
            });
            snackbar(`Album ID ${updateId} Updated Successfully`,'success');
        }
    };
}
function onRemove(ele){

    let removeId = ele.closest('.col-md-3').id;

    Swal.fire({
        title:'Are you sure?',
        text:'Delete this Album?',
        icon:'warning',
        showCancelButton:true,
        confirmButtonText:'Yes Delete'
    })
    .then((result)=>{

        if(result.isConfirmed){
            onSpinner();

            let xhr = new XMLHttpRequest();
            xhr.open('DELETE',`${ALBUM_URL}/${removeId}`,true);
            xhr.send();
            xhr.onload = function(){
                offSpinner();
                if(xhr.status >= 200 && xhr.status < 300){

                    ele.closest('.col-md-3').remove();
                    snackbar(`Album ID ${removeId} Deleted Successfully`,'success');
                }
            };
        }
    });
}
// EVENTS
albumForm.addEventListener('submit', onSubmitHandler);
updateBtn.addEventListener('click',onUpdateHandler);

