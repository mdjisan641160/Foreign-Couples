const AUTH = { name: "Jisan", email: "mdjisan641160@gmail.com", pass: "12345" };

let localStream;
let meetingInterval;

// ১. পেজ লোড হওয়ার সাথে সাথেই ডেটা পুনরুদ্ধার করা
let savedMeetingDate = localStorage.getItem('meetingDate') || "2024-12-31T00:00";
let savedYouTubeId = localStorage.getItem('youtubeVideoId') || "";

// তারিখ ইনপুট বক্সে আগের তারিখ সেট করে রাখা
window.onload = () => {
    document.getElementById('user-date-input').value = savedMeetingDate;
    if(savedYouTubeId) {
        loadYouTubeVideo(savedYouTubeId);
    }
};

function validateLogin() {
    const n = document.getElementById('login-name').value;
    const e = document.getElementById('login-email').value;
    const p = document.getElementById('login-pass').value;
    if(n === AUTH.name && e === AUTH.email && p === AUTH.pass) {
        initDashboard();
    } else {
        document.getElementById('error-msg').innerText = "🚨 Access Denied!";
    }
}

function initDashboard() {
    document.getElementById('login-page').classList.remove('active');
    document.getElementById('dashboard-page').classList.add('active');
    startClocks();
    startCountdown();
    displayMedia();
}

function startClocks() {
    setInterval(() => {
        const now = new Date();
        const opt = { hour12: true, hour: '2-digit', minute: '2-digit', second: '2-digit' };
        document.getElementById('local-time').innerText = now.toLocaleTimeString('en-GB', { ...opt, timeZone: 'Asia/Dhaka' });
        document.getElementById('abroad-time').innerText = now.toLocaleTimeString('en-GB', { ...opt, timeZone: 'Asia/Riyadh' });
    }, 1000);
}

// কাউন্টডাউন - এটি সব সময় savedMeetingDate ভ্যারিয়েবল ব্যবহার করবে
function startCountdown() {
    if(meetingInterval) clearInterval(meetingInterval);
    
    meetingInterval = setInterval(() => {
        const target = new Date(savedMeetingDate).getTime();
        const now = new Date().getTime();
        const diff = target - now;
        
        if(diff < 0) {
            document.getElementById('timer').innerHTML = "<h3>🎉 The Day Has Arrived! ❤️</h3>";
            return;
        }

        const d = Math.floor(diff / 86400000), h = Math.floor((diff % 86400000) / 3600000), m = Math.floor((diff % 3600000) / 60000), s = Math.floor((diff % 60000) / 1000);
        document.getElementById('timer').innerHTML = `
            <div class="countdown-item"><span>${d}d</span></div>
            <div class="countdown-item"><span>${h}h</span></div>
            <div class="countdown-item"><span>${m}m</span></div>
            <div class="countdown-item"><span>${s}s</span></div>
        `;
    }, 1000);
}

function saveNewMeetingDate() {
    const inputDate = document.getElementById('user-date-input').value;
    if(inputDate) {
        localStorage.setItem('meetingDate', inputDate); // পার্মানেন্টলি সেভ
        savedMeetingDate = inputDate;
        startCountdown();
        alert("Success! Meeting date is saved forever. ❤️");
    }
}

// ইউটিউব ভিডিও সেভ লজিক
function startWatchParty() {
    const url = prompt("Enter YouTube URL:");
    if(url) {
        let id = "";
        if(url.includes("v=")) id = url.split('v=')[1].split('&')[0];
        else if(url.includes("be/")) id = url.split('be/')[1];
        
        if(id) {
            localStorage.setItem('youtubeVideoId', id); // ভিডিও আইডি সেভ
            loadYouTubeVideo(id);
        }
    }
}

function loadYouTubeVideo(id) {
    document.getElementById('shared-video').src = `https://www.youtube.com/embed/${id}?autoplay=1`;
    document.getElementById('youtube-party').style.display = 'block';
}

function endCall() {
    if(localStream) localStream.getTracks().forEach(t => t.stop());
    document.getElementById('local-video').srcObject = null;
    document.getElementById('remote-status').innerText = "Call Ended";
    // কল কাটলে ইউটিউবও বন্ধ করতে চাইলে নিচের লাইনগুলো এনাবল করুন:
    // localStorage.removeItem('youtubeVideoId');
    // document.getElementById('youtube-party').style.display = 'none';
}

// মিডিয়া ফিড (গ্যালারিও সেভ থাকবে)
document.getElementById('media-input').addEventListener('change', function(e) {
    const files = Array.from(e.target.files);
    let gallery = JSON.parse(localStorage.getItem('gallery')) || [];
    let count = 0;

    if (files.length === 0) return;

    files.forEach((file) => {
        const reader = new FileReader();
        reader.onload = (event) => {
            gallery.push(event.target.result);
            count++;
            // যখন সব ছবি রিড করা শেষ হবে, তখন একবারেই সেভ হবে
            if (count === files.length) {
                localStorage.setItem('gallery', JSON.stringify(gallery));
                displayMedia();
            }
        };
        reader.readAsDataURL(file);
    });
});

function displayMedia() {
    const gallery = JSON.parse(localStorage.getItem('gallery')) || [];
    const mediaFeed = document.getElementById('media-feed');
    if (!mediaFeed) return;

    mediaFeed.innerHTML = ""; // আগের কন্টেন্ট ক্লিয়ার করা

    gallery.forEach((photoSrc) => {
        const img = document.createElement('img');
        img.src = photoSrc;
        img.classList.add('media-item');
        
        // ফোনের জন্য স্টাইল ফিক্স
        img.style.width = "100px";
        img.style.height = "100px";
        img.style.objectFit = "cover";
        img.style.margin = "5px";
        img.style.borderRadius = "8px";
        
        mediaFeed.appendChild(img);
    });
}

// পেজ লোড হলে ছবি দেখানোর জন্য
window.addEventListener('load', displayMedia);
// ১৫০ নম্বর লাইন এখানে শেষ। এর নিচেই আপনার ১৫১ লাইনের showSection শুরু হবে।
// নেভিগেশন ও অন্যান্য
function showSection(id) {
    document.getElementById('dashboard-page').classList.remove('active');
    document.getElementById('section-container').classList.add('active');
    document.querySelectorAll('.content-section').forEach(s => s.style.display = 'none');
    document.getElementById(id).style.display = 'flex';
}

function goBack() {
    document.getElementById('section-container').classList.remove('active');
    document.getElementById('dashboard-page').classList.add('active');
}

async function startCamera() {
    try {
        localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        document.getElementById('local-video').srcObject = localStream;
        document.getElementById('cam-btn').innerText = "📷 Camera On";
    } catch(e) { alert("Camera Error!"); }
}

function startCall() {
    if(!localStream) return alert("Start camera first!");
    
    // কল বাটনে ক্লিক করলে টেক্সট পরিবর্তন হবে
    document.getElementById('remote-status').innerText = "Connecting..."; 
    
    // এরপর যখন সিগন্যালিং শুরু হবে তখন Ringing দেখাতে পারেন
    setTimeout(() => {
        document.getElementById('remote-status').innerText = "Ringing...";
    }, 1000);
}

function toggleAudio() {
    const a = document.getElementById('bg-audio');
    a.paused ? a.play() : a.pause();
    document.getElementById('audio-icon').innerText = a.paused ? "🔈" : "🔊";
}