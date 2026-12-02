const video = document.querySelector('video');
const statusEl = document.querySelector('#status');
const secret = document.querySelector('#secret');
const registerBtn = document.querySelector('#registerBtn');
const loginBtn = document.querySelector('#loginBtn');
const lockBtn = document.querySelector('#lockBtn');

let myface = null;

async function loadModel() {
    await faceapi.nets.tinyFaceDetector.loadFromUri('./models');
    await faceapi.nets.faceLandmark68Net.loadFromUri('./models');
    await faceapi.nets.faceRecognitionNet.loadFromUri('./models');
}

async function startCam() {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    video.srcObject = stream;
}

async function detectFace() {
    return await faceapi
        .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceDescriptor();
}

loadModel()
    .then(startCam)
    .then(() => {
        statusEl.textContent = "جاهز";
    })
    .catch((err) => {
        console.error(err);
        statusEl.textContent = "حصل خطأ في تحميل الموديلات أو الكاميرا";
    });

registerBtn.addEventListener('click', async () => {
    statusEl.textContent = "بيفحص...";
    const det = await detectFace();
    if (!det) {
        statusEl.textContent = "مفيش وش ظاهر";
        return;
    }
    myface = det.descriptor;
    statusEl.textContent = "بصمة وشك محفوظة! تم التسجيل";
});

loginBtn.addEventListener('click', async () => {
    if (!myface) {
        statusEl.textContent = "سجل وجهك الأول";
        return;
    }
    statusEl.textContent = "بيفحص...";
    const det = await detectFace();
    if (!det) {
        statusEl.textContent = "مفيش وش ظاهر";
        return;
    }

    const distance = faceapi.euclideanDistance(det.descriptor, myface);
    if (distance < 0.6) {
        statusEl.textContent = "تم الدخول";
        secret.classList.remove("hide");
        lockBtn.classList.remove("hide");
    } else {
        statusEl.textContent = "مش أنت";
    }
});

lockBtn.addEventListener('click', () => {
    secret.classList.add("hide");
    lockBtn.classList.add("hide");
    statusEl.textContent = "جاهز";
});script