/* Appointment request form shared across booking links. */
(function () {
  'use strict';

  var dialog = document.getElementById('booking-dialog');
  var form = document.getElementById('booking-form');
  if (!dialog || !form) return;

  var UTM_STORAGE_KEY = 'nc_utm_data';

  function captureUtmParams() {
    try {
      var params = new URLSearchParams(window.location.search);
      var source = params.get('utm_source');
      var medium = params.get('utm_medium');
      var campaign = params.get('utm_campaign');
      var content = params.get('utm_content');
      if (source || medium || campaign || content) {
        var data = {
          utm_source: source || '',
          utm_medium: medium || '',
          utm_campaign: campaign || '',
          utm_content: content || '',
          landing_page: window.location.pathname
        };
        sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(data));
      }
    } catch (e) {
      /* Ignore storage errors in private mode */
    }
  }

  function getStoredUtm() {
    try {
      var raw = sessionStorage.getItem(UTM_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  captureUtmParams();

  var service = document.getElementById('booking-service');
  var phoneInput = document.getElementById('booking-phone');
  var packageInput = document.getElementById('booking-package');
  var vehicleInput = document.getElementById('booking-vehicle');
  var status = form.querySelector('.booking-status');
  var dateInput = form.elements.date;
  var now = new Date();
  var today = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  dateInput.min = today;

  function validatePhone() {
    var value = phoneInput.value.trim();
    var digits = value.replace(/\D/g, '');
    var valid = /^[0-9+().\s-]+$/.test(value) && digits.length >= 8 && digits.length <= 15;
    phoneInput.setCustomValidity(valid || !value ? '' : 'Nhập số điện thoại hợp lệ (8–15 chữ số).');
  }

  function showStatus(message, state) {
    status.textContent = message;
    status.hidden = false;
    status.classList.toggle('is-error', state === 'error');
    status.classList.toggle('is-success', state === 'success');
    status.classList.toggle('is-pending', state === 'pending');
  }

  function createRequestId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (char) {
      var random = Math.random() * 16 | 0;
      return (char === 'x' ? random : (random & 3 | 8)).toString(16);
    });
  }

  document.addEventListener('click', function (event) {
    var trigger = event.target.closest('[data-booking-trigger]');
    if (trigger) {
      event.preventDefault();
      form.reset();
      delete form.dataset.requestId;
      status.hidden = true;
      status.textContent = '';
      service.value = trigger.dataset.bookingService || '';
      packageInput.value = trigger.dataset.bookingPackage || '';
      vehicleInput.value = trigger.dataset.bookingVehicle || '';
      dateInput.min = today;
      dialog.showModal();
      form.elements.name.focus();
      return;
    }

    if (event.target.closest('[data-booking-close]')) dialog.close();
  });

  dialog.addEventListener('click', function (event) {
    if (event.target === dialog) dialog.close();
  });

  phoneInput.addEventListener('input', validatePhone);

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    validatePhone();
    if (!form.reportValidity()) return;

    var endpoint = form.dataset.endpoint.trim();
    if (!endpoint) {
      showStatus('Form chưa được kết nối với hệ thống đặt lịch. Thông tin chưa được gửi; vui lòng gọi 0913 047 775 để đặt lịch.', 'error');
      return;
    }

    var payload = Object.fromEntries(new FormData(form).entries());
    var utm = getStoredUtm();
    if (utm) {
      var utmTag = '[Nguồn: ' + [utm.utm_source, utm.utm_medium, utm.utm_campaign, utm.utm_content].filter(Boolean).join(' / ') + ']';
      var baseNote = (payload.note || '').trim();
      if (baseNote.indexOf(utmTag) === -1) {
        payload.note = (baseNote ? baseNote + ' | ' + utmTag : utmTag).slice(0, 1000);
      }
    }
    form.dataset.requestId = form.dataset.requestId || createRequestId();
    payload.requestId = form.dataset.requestId;
    var submitButton = form.querySelector('[type="submit"]');
    submitButton.disabled = true;
    showStatus('Đang gửi yêu cầu đặt lịch...', 'pending');

    fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
      body: JSON.stringify(payload)
    }).then(function (response) {
      if (!response.ok) throw new Error('Máy chủ phản hồi HTTP ' + response.status + '.');
      return response.json();
    }).then(function (result) {
      if (!result || result.ok !== true) {
        throw new Error(result && result.error ? result.error : 'Máy chủ chưa xác nhận đã lưu yêu cầu.');
      }
      if (typeof window.gtag === 'function' && !result.duplicate) {
        window.gtag('event', 'generate_lead', {
          service_name: payload.service || '',
          package_name: payload.package || '',
          vehicle_name: payload.vehicle || '',
          utm_source: utm ? utm.utm_source : '(direct)',
          utm_medium: utm ? utm.utm_medium : '(none)',
          utm_campaign: utm ? utm.utm_campaign : '(not set)'
        });
      }
      showStatus(result.duplicate
        ? 'Yêu cầu này đã được ghi nhận trước đó. Chúng tôi sẽ liên hệ xác nhận với bạn.'
        : 'Đã gửi yêu cầu đặt lịch. Chúng tôi sẽ liên hệ xác nhận với bạn.', 'success');
      form.reset();
      delete form.dataset.requestId;
      dateInput.min = today;
    }).catch(function (error) {
      showStatus('Không gửi được yêu cầu đặt lịch. ' + error.message + ' Vui lòng thử lại hoặc gọi 0913 047 775.', 'error');
    }).finally(function () {
      submitButton.disabled = false;
    });
  });
}());
