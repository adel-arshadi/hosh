const fileInput = document.getElementById('file-input');
const predictButton = document.getElementById('predict-button');
const statusMessage = document.getElementById('status-message');
const resultsList = document.getElementById('results-list');
const imageDisplay = document.getElementById('image-display');

function convertGPSToDecimal(gpsArray, ref) {
    const degrees = gpsArray[0] ?
    gpsArray[0].numerator /
    gpsArray[0].denominator : 0;
    const minutes = gpsArray[1] ?
    gpsArray[1].numerator /
    gpsArray[1].denominator : 0;
    const seconds = gpsArray[2] ?
    gpsArray[2].numerator /
    gpsArray[2].denominator : 0;


let decimal = degrees + (minutes / 60) + (seconds / 3600);

if (ref === 'S' || ref === 'W') {
    decimal = -decimal;
}
return decimal;
}

function extractExifData() {
    const file = fileInput.files[0];

    if (!file) {
        statusMessage.textContent = 'خطا: لطفا ابتدا یک فایل تصویر انتخاب کنید.';
        return;
    }

    resultsList.innerHTML = '';

    statusMessage.textContent = 'در حال پردازش و استخراج است...';

    EXIF.getData(file, function() {
        statusMessage.textContent = 'تصویر با موفقیت بارگذاری شد.';

        const allTags = EXIF.getAllTags(this);

        if (Object.keys(allTags).length === 0) {
            statusMessage.textContent = '.بارگذاری نمی شود EXIF در این تصویر یافت نشد یا پشتیبانی';

            return;
        }

        let items = [];

        const dataTime = allTags.DateTimeOriginal || allTags.DateTime;
        if (dataTime) {
            const [datePart, timePart] = dataTime.split(' ');
            items.push(`<li><b>تاریخ ثبت:</b> ${datePart || 'یافت نشد'}</li>`);
            items.push(`<li><b>ساعت ثبت:</b> ${timePart || 'یافت نشد'}</li>`);
            
        } else {
            items.push(`<li><b>تاریخ و ساعت:</b>یافت نشد</li>`);
        }

        const model = allTags.model || 'یافت نشد';
        items.push(`<li><b>مدل دستگاه/دوربین:</b> ${model}</li>`);

        const gpsLatitude = EXIF.getTag(this, "GPSLatitude");
        const gpsLotitude = EXIF.getTag(this, "GPSLongitude");

        if (gpsLatitude && gpsLotitude) {
            const lat = convertGPSToDecimal(gpsLatitude, EXIF.getTag(this, "GPSLatitudeRef"));
            const lon = convertGPSToDecimal(gpsLotitude, EXIF.getTag(this, "GPSLongitudeRef"));

            items.push(`<li><b>عرض جغرافیایی (Latitude):</b> ${lat.toFixed(6)}</li>`);
            items.push(`<li><b>طول جغرافیایی (Longitude):</b> ${lon.toFixed(6)}</li>`);

            items.push(`<li><b>:منطقه (نقشه) </b> <a href="http://maps.google.com/maps?q=${lat}, ${lon}" target="_blank">مشاهده موقعیت روی نقشه</a></li>`);

        } else {
            items.push(`<li><b>موقعیت جغرافیایی (GPS):</b>یافت نشد(ممکن است GPS دوربین خاموش بوده باشد)</li>`);
        }

        resultsList.innerHTML = items.join('');
    });
}

predictButton.addEventListener('click', extractExifData);

fileInput.addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            imageDisplay.src = e.target.result;
            imageDisplay.style.display = 'block';
        };
        reader.readAsDataURL(file);
    } else {
        imageDisplay.style.display = 'none';
    }
});