// JolCar Frontend Entry Point: Fleet Showcase, Brochure Stage, and /api/bookings CRUD

import {
  FLEET_VEHICLES,
  findFleetVehicleByZone
} from './fleetData.js';
import {
  ApiError,
  fetchBookings,
  fetchBookingById,
  createBooking,
  updateBooking,
  deleteBooking
} from './api.js';
import {
  renderFleetGrid,
  renderBrochurePicker,
  renderBrochureSpotlight,
  populateCarSpecsDrawer,
  renderBookingsSkeletons,
  renderBookingsTable,
  populateBookingDetailDrawer,
  updateFormVehiclePreview,
  showServerBanner,
  hideServerBanner,
  showToast
} from './ui.js';

const state = {
  rateMode: 'day',
  fleetCategory: 'all',
  fleetFuel: 'all',
  fleetSearch: '',
  spotlightVehicle: FLEET_VEHICLES.find((v) => v.slug === 'lexus-lc500') || FLEET_VEHICLES[0],
  inspectedVehicle: null,
  bookingStatusFilter: 'all',
  bookingSearch: '',
  bookings: [],
  activeBookingDetail: null,
  editingBookingId: null
};

// DOM References
const siteHeader = document.getElementById('siteHeader');
const fleetGrid = document.getElementById('fleetGrid');
const fleetFuelFilter = document.getElementById('fleetFuelFilter');
const fleetSearchInput = document.getElementById('fleetSearchInput');

const brochureElements = {
  picker: document.getElementById('brochurePicker'),
  description: document.getElementById('brochureDescription'),
  image: document.getElementById('brochureCarImage'),
  modelTitle: document.getElementById('brochureModelTitle'),
  rateSummary: document.getElementById('brochureRateSummary'),
  specSheet: document.getElementById('brochureSpecSheet'),
  reserveBtn: document.getElementById('brochureReserveBtn')
};

const specsDialog = document.getElementById('carSpecsDialog');
const specsDrawerElements = {
  classLabel: document.getElementById('specsDrawerClass'),
  image: document.getElementById('specsDrawerImage'),
  title: document.getElementById('specsDrawerTitle'),
  summary: document.getElementById('specsDrawerSummary'),
  matrix: document.getElementById('specsDrawerMatrix'),
  dailyRate: document.getElementById('specsDrawerDailyRate'),
  minRate: document.getElementById('specsDrawerMinRate'),
  bookBtn: document.getElementById('specsDrawerBookBtn')
};

const detailDialog = document.getElementById('bookingDetailDialog');
const detailDrawerElements = {
  statusPill: document.getElementById('detailDrawerStatusPill'),
  image: document.getElementById('detailDrawerImage'),
  title: document.getElementById('detailDrawerTitle'),
  subtitle: document.getElementById('detailDrawerSubtitle'),
  matrix: document.getElementById('detailDrawerMatrix'),
  editBtn: document.getElementById('detailEditBtn'),
  deleteBtn: document.getElementById('detailDeleteBtn')
};

const formDialog = document.getElementById('bookingFormDialog');
const bookingForm = document.getElementById('bookingForm');
const formDrawerTitle = document.getElementById('formDrawerTitle');
const bookingSubmitBtn = document.getElementById('bookingSubmitBtn');
const bookingIdField = document.getElementById('bookingIdField');
const bookingCarInput = document.getElementById('bookingCarInput');
const bookingCustomerInput = document.getElementById('bookingCustomerInput');
const bookingStartInput = document.getElementById('bookingStartInput');
const bookingEndInput = document.getElementById('bookingEndInput');
const bookingStatusSelect = document.getElementById('bookingStatusSelect');
const fleetCarOptions = document.getElementById('fleetCarOptions');

const formPreviewElements = {
  container: document.getElementById('formVehiclePreview'),
  title: document.getElementById('formPreviewTitle'),
  rate: document.getElementById('formPreviewRate'),
  img: document.getElementById('formPreviewImg')
};

const mainBannerElements = {
  container: document.getElementById('mainServerBanner'),
  code: document.getElementById('mainBannerCode'),
  message: document.getElementById('mainBannerMessage'),
  close: document.getElementById('mainBannerClose')
};

const formBannerElements = {
  container: document.getElementById('formServerBanner'),
  code: document.getElementById('formBannerCode'),
  message: document.getElementById('formBannerMessage'),
  close: document.getElementById('formBannerClose')
};

const bookingsTableBody = document.getElementById('bookingsTableBody');
const bookingsEmptyContainer = document.getElementById('bookingsEmptyContainer');
const bookingsCountLabel = document.getElementById('bookingsCountLabel');
const activeEndpointLabel = document.getElementById('activeEndpointLabel');
const bookingSearchInput = document.getElementById('bookingSearchInput');
const findByIdForm = document.getElementById('findByIdForm');
const findBookingIdInput = document.getElementById('findBookingIdInput');
const toastRegion = document.getElementById('toastRegion');

function syncHeaderScrollState() {
  siteHeader.classList.toggle('is-scrolled', window.scrollY > 18);
}

function populateCarDatalist() {
  for (const vehicle of FLEET_VEHICLES) {
    const option = document.createElement('option');
    option.value = vehicle.name;
    fleetCarOptions.appendChild(option);
  }
}

function getFilteredFleet() {
  const query = state.fleetSearch.trim().toLowerCase();
  return FLEET_VEHICLES.filter((vehicle) => {
    if (state.fleetCategory !== 'all' && vehicle.category !== state.fleetCategory) {
      return false;
    }
    if (state.fleetFuel !== 'all' && vehicle.fuelType !== state.fleetFuel) {
      return false;
    }
    if (query) {
      const haystack = `${vehicle.name} ${vehicle.model} ${vehicle.classLabel} ${vehicle.zone}`.toLowerCase();
      return haystack.includes(query);
    }
    return true;
  });
}

function refreshFleetUI() {
  const filtered = getFilteredFleet();
  renderFleetGrid(fleetGrid, filtered, state.rateMode, {
    onInspectVehicle: openCarSpecsDrawer,
    onReserveVehicle: (vehicle) => openCreateBookingDrawer({ car: vehicle.name }),
    onResetFilters: () => {
      state.fleetCategory = 'all';
      state.fleetFuel = 'all';
      state.fleetSearch = '';
      const allRadio = document.querySelector('input[name="fleetCategory"][value="all"]');
      if (allRadio) {
        allRadio.checked = true;
      }
      fleetFuelFilter.value = 'all';
      fleetSearchInput.value = '';
      refreshFleetUI();
    }
  });
}

function openCarSpecsDrawer(vehicle) {
  state.inspectedVehicle = vehicle;
  populateCarSpecsDrawer(specsDrawerElements, vehicle);
  specsDialog.showModal();
}

function defaultDatePair() {
  const heroStart = document.getElementById('heroStartDate')?.value || '2027-02-10';
  const heroEnd = document.getElementById('heroEndDate')?.value || '2027-02-14';
  return { startDate: heroStart, endDate: heroEnd };
}

function openCreateBookingDrawer(prefill = {}) {
  state.editingBookingId = null;
  hideServerBanner(formBannerElements);

  const dates = defaultDatePair();
  bookingIdField.value = '';
  bookingCarInput.value = prefill.car ?? '';
  bookingCustomerInput.value = prefill.customer ?? '';
  bookingStartInput.value = prefill.startDate ?? dates.startDate;
  bookingEndInput.value = prefill.endDate ?? dates.endDate;
  bookingStatusSelect.value = prefill.status ?? 'confirmed';

  formDrawerTitle.textContent = 'New reservation';
  bookingSubmitBtn.textContent = 'Confirm reservation';
  updateFormVehiclePreview(formPreviewElements, bookingCarInput.value);

  if (specsDialog.open) {
    specsDialog.close();
  }
  formDialog.showModal();
}

function openEditBookingDrawer(booking) {
  state.editingBookingId = booking.id;
  hideServerBanner(formBannerElements);

  bookingIdField.value = String(booking.id);
  bookingCarInput.value = booking.car ?? '';
  bookingCustomerInput.value = booking.customer ?? '';
  bookingStartInput.value = booking.startDate ?? '';
  bookingEndInput.value = booking.endDate ?? '';
  bookingStatusSelect.value = booking.status ?? 'confirmed';

  formDrawerTitle.textContent = `Edit reservation #${booking.id}`;
  bookingSubmitBtn.textContent = 'Save changes';
  updateFormVehiclePreview(formPreviewElements, bookingCarInput.value);

  if (detailDialog.open) {
    detailDialog.close();
  }
  formDialog.showModal();
}

function reportApiError(error, targetBanner = mainBannerElements) {
  const status = error instanceof ApiError ? error.status : 500;
  const message = error?.message || 'Unexpected error communicating with the server';

  showServerBanner(targetBanner, status, message);
  showToast(toastRegion, {
    title: `HTTP ${status} Error`,
    message,
    variant: 'error'
  });
}

function getSearchFilteredBookings() {
  const query = state.bookingSearch.trim().toLowerCase();
  if (!query) {
    return state.bookings;
  }
  return state.bookings.filter((item) => {
    const haystack = `#${item.id} ${item.car} ${item.customer} ${item.status}`.toLowerCase();
    return haystack.includes(query);
  });
}

function renderCurrentBookingsView() {
  const visible = getSearchFilteredBookings();
  bookingsCountLabel.textContent = `${visible.length} ${
    visible.length === 1 ? 'reservation' : 'reservations'
  } shown`;

  renderBookingsTable(bookingsTableBody, bookingsEmptyContainer, visible, {
    onCreateNew: () => openCreateBookingDrawer({ car: FLEET_VEHICLES[0].name }),
    onInspectBooking: handleInspectBookingById,
    onEditBooking: openEditBookingDrawer,
    onDeleteBooking: handleDeleteBooking
  });
}

async function loadBookings() {
  renderBookingsSkeletons(bookingsTableBody);
  bookingsEmptyContainer.hidden = true;

  const expectedEndpoint =
    state.bookingStatusFilter !== 'all'
      ? `/api/bookings?status=${encodeURIComponent(state.bookingStatusFilter)}`
      : '/api/bookings';
  activeEndpointLabel.textContent = `Request: GET ${expectedEndpoint}`;

  try {
    const { bookings, endpoint } = await fetchBookings(state.bookingStatusFilter);
    hideServerBanner(mainBannerElements);
    state.bookings = bookings;
    activeEndpointLabel.textContent = `Request: GET ${endpoint}`;
    renderCurrentBookingsView();
  } catch (error) {
    state.bookings = [];
    renderCurrentBookingsView();
    bookingsCountLabel.textContent = 'Unable to load reservations';
    reportApiError(error, mainBannerElements);
  }
}

async function handleInspectBookingById(rawId) {
  try {
    const { booking, endpoint } = await fetchBookingById(rawId);
    hideServerBanner(mainBannerElements);
    activeEndpointLabel.textContent = `Request: GET ${endpoint}`;
    state.activeBookingDetail = booking;
    populateBookingDetailDrawer(detailDrawerElements, booking);
    detailDialog.showModal();
  } catch (error) {
    if (error instanceof ApiError && error.endpoint) {
      activeEndpointLabel.textContent = `Request: GET ${error.endpoint}`;
    }
    reportApiError(error, mainBannerElements);
  }
}

async function handleDeleteBooking(id) {
  try {
    const { endpoint } = await deleteBooking(id);
    hideServerBanner(mainBannerElements);
    activeEndpointLabel.textContent = `Request: DELETE ${endpoint} (204 No Content)`;

    if (detailDialog.open && state.activeBookingDetail?.id === id) {
      detailDialog.close();
      state.activeBookingDetail = null;
    }

    showToast(toastRegion, {
      title: 'HTTP 204 No Content',
      message: `Reservation #${id} deleted from the fleet schedule.`,
      variant: 'success'
    });

    await loadBookings();
  } catch (error) {
    reportApiError(error, mainBannerElements);
  }
}

async function handleBookingFormSubmit(event) {
  event.preventDefault();
  hideServerBanner(formBannerElements);

  const payload = {
    car: bookingCarInput.value,
    customer: bookingCustomerInput.value,
    startDate: bookingStartInput.value,
    endDate: bookingEndInput.value,
    status: bookingStatusSelect.value
  };

  bookingSubmitBtn.disabled = true;

  try {
    if (state.editingBookingId !== null) {
      const { booking, endpoint } = await updateBooking(state.editingBookingId, payload);
      activeEndpointLabel.textContent = `Request: PUT ${endpoint}`;
      formDialog.close();
      showToast(toastRegion, {
        title: `HTTP 200 Updated (#${booking.id})`,
        message: `${booking.car} scheduled for ${booking.customer}.`,
        variant: 'success'
      });
    } else {
      const { booking, endpoint } = await createBooking(payload);
      activeEndpointLabel.textContent = `Request: POST ${endpoint}`;
      formDialog.close();
      showToast(toastRegion, {
        title: `HTTP 201 Created (#${booking.id})`,
        message: `${booking.car} reserved for ${booking.customer}.`,
        variant: 'success'
      });
    }

    await loadBookings();
    document.getElementById('reservations')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  } catch (error) {
    reportApiError(error, formBannerElements);
  } finally {
    bookingSubmitBtn.disabled = false;
  }
}

function wireDialogDismissal() {
  document.querySelectorAll('[data-close-dialog]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-close-dialog');
      const dialog = document.getElementById(targetId);
      if (dialog?.open) {
        dialog.close();
      }
    });
  });

  [specsDialog, detailDialog, formDialog].forEach((dialog) => {
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) {
        dialog.close();
      }
    });
  });
}

function init() {
  syncHeaderScrollState();
  window.addEventListener('scroll', syncHeaderScrollState, { passive: true });

  populateCarDatalist();
  wireDialogDismissal();

  // Brochure Spotlight initialization
  renderBrochurePicker(brochureElements.picker, state.spotlightVehicle.slug, (selectedVehicle) => {
    state.spotlightVehicle = selectedVehicle;
    renderBrochureSpotlight(brochureElements, selectedVehicle);
  });
  renderBrochureSpotlight(brochureElements, state.spotlightVehicle);

  brochureElements.reserveBtn.addEventListener('click', () => {
    openCreateBookingDrawer({ car: state.spotlightVehicle.name });
  });

  // Fleet rate mode, category, fuel, and search filters
  document.querySelectorAll('input[name="rateMode"]').forEach((input) => {
    input.addEventListener('change', () => {
      if (input.checked) {
        state.rateMode = input.value;
        refreshFleetUI();
      }
    });
  });

  document.querySelectorAll('input[name="fleetCategory"]').forEach((input) => {
    input.addEventListener('change', () => {
      if (input.checked) {
        state.fleetCategory = input.value;
        refreshFleetUI();
      }
    });
  });

  fleetFuelFilter.addEventListener('change', () => {
    state.fleetFuel = fleetFuelFilter.value;
    refreshFleetUI();
  });

  fleetSearchInput.addEventListener('input', () => {
    state.fleetSearch = fleetSearchInput.value;
    refreshFleetUI();
  });

  refreshFleetUI();

  // Specs drawer booking handoff
  specsDrawerElements.bookBtn.addEventListener('click', () => {
    if (state.inspectedVehicle) {
      openCreateBookingDrawer({ car: state.inspectedVehicle.name });
    }
  });

  // Hero quick trip bar handoff into New Reservation drawer
  document.getElementById('heroTripForm').addEventListener('submit', (event) => {
    event.preventDefault();
    const zone = document.getElementById('heroZoneSelect').value;
    const startDate = document.getElementById('heroStartDate').value;
    const endDate = document.getElementById('heroEndDate').value;
    const suggestedCar = findFleetVehicleByZone(zone);
    openCreateBookingDrawer({
      car: suggestedCar.name,
      startDate,
      endDate
    });
  });

  // Header & section "New reservation" triggers
  document.getElementById('headerNewBookingBtn').addEventListener('click', () => {
    openCreateBookingDrawer({ car: FLEET_VEHICLES[0].name });
  });
  document.getElementById('openCreateBookingBtn').addEventListener('click', () => {
    openCreateBookingDrawer({});
  });

  // Live preview inside reservation form as car model changes
  bookingCarInput.addEventListener('input', () => {
    updateFormVehiclePreview(formPreviewElements, bookingCarInput.value);
  });

  bookingForm.addEventListener('submit', handleBookingFormSubmit);

  // Detail drawer Edit & Delete triggers
  detailDrawerElements.editBtn.addEventListener('click', () => {
    if (state.activeBookingDetail) {
      openEditBookingDrawer(state.activeBookingDetail);
    }
  });

  detailDrawerElements.deleteBtn.addEventListener('click', () => {
    if (state.activeBookingDetail) {
      handleDeleteBooking(state.activeBookingDetail.id);
    }
  });

  // Banner dismissals
  mainBannerElements.close.addEventListener('click', () => hideServerBanner(mainBannerElements));
  formBannerElements.close.addEventListener('click', () => hideServerBanner(formBannerElements));

  // Reservations live status filter (?status=...)
  document.querySelectorAll('input[name="bookingStatus"]').forEach((input) => {
    input.addEventListener('change', () => {
      if (input.checked) {
        state.bookingStatusFilter = input.value;
        loadBookings();
      }
    });
  });

  bookingSearchInput.addEventListener('input', () => {
    state.bookingSearch = bookingSearchInput.value;
    renderCurrentBookingsView();
  });

  // Find by ID quick-lookup form (novalidate)
  findByIdForm.addEventListener('submit', (event) => {
    event.preventDefault();
    handleInspectBookingById(findBookingIdInput.value);
  });

  // Initial GET /api/bookings fetch
  loadBookings();
}

init();
