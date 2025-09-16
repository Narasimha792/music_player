document.getElementById("crossfoot").addEventListener("click", () => {
    document.querySelector(".footer").style.bottom = `-100px`;
    document.querySelector(".player").style.bottom = `20px`
    document.querySelector(".songlib").style.height = `44vh`
    document.querySelector(".footul").style.bottom = `100px`

})
let currentsong = new Audio();
let songs = []
let currentfolder;
async function getSongs(folder) {
    songs = []
    currentfolder = folder;
    let a = await fetch(`http://127.0.0.1:5500/Songs/${currentfolder}/`)
    let rawdata = await a.text();
    let div = document.createElement("div");
    div.innerHTML = rawdata;
    let as = div.getElementsByTagName("a")
    for (const a of as) {
        if (a.href.endsWith('mp3')) {
            // Get the full filename for playback
            let fileName = decodeURIComponent(a.href.split(`/Songs/${currentfolder}/`)[1]);
            songs.push(fileName);
        }
    }
    return songs
}

async function displayAlbums() {
    let folders = []
    let A = await fetch('http://127.0.0.1:5500/Songs/')
    rawdata = await A.text();
    let div = document.createElement("div");
    div.innerHTML = rawdata;
    let as = div.getElementsByTagName("a")
    Array.from(as).forEach(e => {
        if (e.href.includes('/Songs/')) {
            let f = e.href.split("/Songs/")[1]
            folders.push(f)
        }


    })
    console.log(folders)
    let cardsDiv = document.querySelector(".cards");
    cardsDiv.innerHTML = "";
    for (const folder of folders) {
        console.log(folder)
        cardsDiv.innerHTML += `<div class="cardcontainer" data-folder="${folder}">
            <div class="cardimg">
                <img class="cardimage" src="http://127.0.0.1:5500/Songs/${folder}/${folder}.jpg" alt="img">
                <div class="playhover">
                    <img src="svg/play.svg" alt="" srcset="">
                </div>
            </div>
            <ul class="cardul">
                <li><a href="#">${folder}</a></li>
                <li id="artist"><a href="#">unknown artist</a></li>
            </ul>
        </div>`
    }
}
// displayAlbums()
async function main(folder) {
    //console.log(folder)
    let songs = await getSongs(folder)
    let songul = document.querySelector(".songlib ul")
    songul.innerHTML = "";
    for (const a of songs) {
        songul.innerHTML += `<li>
            <div class="space-between libul">
                <img class="playlib" src="Songs/${folder}/${folder}.jpg" alt="">
                <div class="info">
                    <div>${a}</div>
                </div>
            </div>
            <div class="play-now">
                <img src="svg/play.svg" alt="play">
            </div>
        </li>`
    }
    songlib(); // Ensure songlib is called after rendering
}
// convert seconds to minutes
function formatTime(seconds) {
    const mins = Math.floor(seconds / 60) || 0;
    const secs = Math.floor(seconds % 60) || 0;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}
//play song from lib
const playmp3 = (track) => {
    currentsong.src = `/Songs/${currentfolder}/${track}`;
    currentsong.play();
    document.getElementById("songinfo").innerHTML = track;
    play.src = "svg/pause.svg"
}

function songlib() {
    let songul = document.querySelector(".songlib ul");
    let lis = songul.getElementsByTagName("li");
    let arr = Array.from(lis)
    arr.forEach(e => {
        console.log(e.querySelector(".info div").innerText)
        e.addEventListener("click", element => {
            console.log(arr.indexOf(e))
            playmp3(e.querySelector(".info div").innerText)
        })
    })
}
// timeupdate÷\

currentsong.addEventListener("timeupdate", () => {
    //console.log(currentsong.currentTime,currentsong.duration)
    document.getElementById("songtime").innerHTML = `${formatTime(currentsong.currentTime)}/${formatTime(currentsong.duration)}`;
    document.querySelector(".circle").style.left = `${(currentsong.currentTime / currentsong.duration) * 100}%`
})



//play



play.addEventListener("click", e => {
    if (!currentsong.src) {
        let songul = document.querySelector(".songlib ul");
        let lis = songul.getElementsByTagName("li");
        if (lis.length === 0) return;
        let track = lis[0].querySelector(".info div").innerText
        playmp3(track)
    }

    else if (!currentsong.paused) {
        currentsong.pause()
        play.src = "svg/play.svg"
    }
    else {
        currentsong.play()
        play.src = "svg/pause.svg"
    }
})
prev.addEventListener("click", e => {
    if (!currentsong.src) {
        let songul = document.querySelector(".songlib ul");
        let lis = songul.getElementsByTagName("li");
        let track = lis[0].querySelector(".info div").innerText
        playmp3(track)
    }
    let currenttrack = decodeURIComponent(currentsong.src.split(`/Songs/${currentfolder}/`)[1])
    console.log(songs.indexOf(currenttrack))
    let index = songs.indexOf(currenttrack)
    index = index - 1
    if (index < 0) {
        index = songs.length - 1
        console.log(songs.length)
    }
    playmp3(songs[(index)])

})



next.addEventListener("click", e => {
    if (!currentsong.src) {
        let songul = document.querySelector(".songlib ul");
        let lis = songul.getElementsByTagName("li");
        let track = lis[0].querySelector(".info div").innerText
        playmp3(track)
    }
    let currenttrack = decodeURIComponent(currentsong.src.split(`/Songs/${currentfolder}/`)[1])
    console.log(songs.indexOf(currenttrack))
    let index = songs.indexOf(currenttrack)
    index = index + 1
    if (index == songs.length) {
        index = 0
    }
    playmp3(songs[(index)])

})

// automatic song change

currentsong.addEventListener("ended", () => {
    let currenttrack = decodeURIComponent(currentsong.src.split(`/Songs/${currentfolder}/`)[1])
    console.log(songs.indexOf(currenttrack))
    let index = songs.indexOf(currenttrack)
    index = index + 1
    if (index == songs.length) {
        index = 0
    }
    playmp3(songs[(index)])
})



//seekbr event listener
document.querySelector(".seekbar").addEventListener("click", e => {
    console.log(e.target.getBoundingClientRect().width, e.offsetX);
    let clickedpoint = e.offsetX
    let totalwidth = e.target.getBoundingClientRect().width
    document.querySelector(".circle").style.left = `${(clickedpoint / totalwidth) * 100}%`
    let newTime = currentsong.duration * (clickedpoint / totalwidth)
    currentsong.currentTime = newTime
})
// volbar
volbar.addEventListener("change", e => {
    console.log(e.target, e.target.value)
    currentsong.volume = e.target.value / 100;
})
document.addEventListener("keydown", e => {
    if (e.code === "ArrowUp") {
        e.preventDefault();
        currentsong.volume = Math.min(currentsong.volume + 0.1, 1)
        console.log(currentsong.volume)
        volbar.value = currentsong.volume * 100
    }
    if (e.code === "ArrowDown") {
        e.preventDefault();
        currentsong.volume = Math.max(currentsong.volume - 0.1, 0)
        console.log(currentsong.volume)
        volbar.value = currentsong.volume * 100
    }
    if (e.code === "Space") {
        e.preventDefault();
        play.click();
    }
    if (e.code === "ArrowRight") {
        e.preventDefault();
        next.click()
    }
    if (e.code === "ArrowLeft") {
        e.preventDefault();
        prev.click()
    }
})
// load the folder
async function wait() {
    await displayAlbums();
    let farr = Array.from(document.getElementsByClassName("cardcontainer"))
    farr.forEach(e => {
        e.addEventListener("click", item => {
            console.log(item.currentTarget.dataset)

            if (getComputedStyle(document.querySelector(".left")).left === "1000px") {
                let x = item.currentTarget.dataset.folder
                main(item.currentTarget.dataset.folder);
                document.querySelector(".left").style.left = `20px`;
                document.querySelector(".left").style.width = `100vw`;
                document.querySelector(".left").style.zIndex = 5;
                document.querySelector(".first").style.display = `none`
                document.querySelector(".addtocross").src = "svg/cross.svg"
                document.querySelector(".songlib").style.marginRight = `10vw`;
                document.querySelector(".addtocross").style.marginRight = `5vw`
                // let songul = document.querySelector(".songlib ul");
                // let lis = songul.getElementsByTagName("li");
                // if (lis.length === 0) return;
                // let track = lis[0].querySelector(".info div").innerText
                // playmp3(track)

            }
            else {
                main(item.currentTarget.dataset.folder);
                document.querySelector(".first").style.display = "flex"
            }
        })
    })
}
wait()


document.querySelector(".addtocross").addEventListener("click", () => {
    document.querySelector(".left").style.left = ""
    document.querySelector(".left").style.width = "";
    document.querySelector(".addtocross").src = "svg/add.svg"
    document.querySelector(".songlib").style.marginRight = "";
    document.querySelector(".addtocross").style.marginRight = "";
})



// responsive
const hamburger = document.querySelector(".hamburger");
const navul = document.querySelector(".navul");
const slash = document.getElementById("slash");

hamburger.addEventListener("click", () => {
    navul.style.right = `15px`;
    hamburger.style.display = `none`;
    let img = document.createElement("img");
    img.src = "svg/cross.svg";
    img.className = "invert";
    img.id = "navclose";
    img.style.cursor = "pointer";
    slash.innerHTML = "";
    slash.appendChild(img);
});

slash.addEventListener("click", (e) => {
    // Only close if the cross icon is clicked
    if (e.target.id === "navclose") {
        navul.style.right = `1000px`;
        slash.innerHTML = "|";
        hamburger.style.display = "";
        console.log(window.innerWidth);
    }
});