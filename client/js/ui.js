// Pure UI rendering helpers for JolCar fleet, specs drawer, bookings table, and HTTP alerts

import {
  FLEET_VEHICLES,
  formatTenge,
  findFleetVehicleByName,
  calculateRentalDays
} from './fleetData.js';

const FALLBACK_CAR_IMAGE = './assets/images/car-kia-k5.png';

function clearChildren(node) {
  while (node.firstChild) {
    node.removeChild(node.firstChild);
  }
}

export function renderFleetGrid(container, vehicles, rateMode, handlers) {
  clearChildren(container);

  if (!vehicles.length) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.style.gridColumn = '1 / -1';

    const title = document.createElement('h3');
    title.className = 'empty-state-title';
    title.textContent = 'No matching vehicles in this filter';

    const copy = document.createElement('p');
    copy.className = 'empty-state-copy';
    copy.textContent = 'Reset the powertrain or class filter to browse all available Astana cars.';

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'btn btn-outline btn-compact';
    resetBtn.textContent = 'Show all vehicles';
    resetBtn.addEventListener('click', handlers.onResetFilters);

    empty.append(title, copy, resetBtn);
    container.appendChild(empty);
    return;
  }

  for (const vehicle of vehicles) {
    const card = document.createElement('article');
    card.className = 'vehicle-card';
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `Inspect ${vehicle.name} technical specifications`);

    const cutoutStage = document.createElement('div');
    cutoutStage.className = 'vehicle-cutout-stage';
    const img = document.createElement('img');
    img.src = vehicle.image;
    img.alt = `${vehicle.name} studio three-quarter view`;
    img.width = 560;
    img.height = 315;
    img.loading = 'lazy';
    cutoutStage.appendChild(img);

    const bodyWrap = document.createElement('div');

    const head = document.createElement('div');
    head.className = 'vehicle-card-head';

    const title = document.createElement('h3');
    title.className = 'vehicle-title';
    title.textContent = vehicle.name;

    const rate = document.createElement('span');
    rate.className = 'vehicle-rate';
    rate.textContent =
      rateMode === 'min'
        ? `${formatTenge(vehicle.pricePerMin)} / min`
        : `${formatTenge(vehicle.pricePerDay)} / day`;

    head.append(title, rate);

    const metaLine = document.createElement('p');
    metaLine.className = 'vehicle-meta-line';
    const alternateRate =
      rateMode === 'min'
        ? `${formatTenge(vehicle.pricePerDay)} / day`
        : `${formatTenge(vehicle.pricePerMin)} / min`;
    metaLine.textContent = `${vehicle.classLabel} · ${alternateRate}`;

    const specRow = document.createElement('div');
    specRow.className = 'vehicle-spec-row';

    const cardSpecs = [
      { key: 'Output', val: `${vehicle.horsepower} hp` },
      { key: '0-100 km/h', val: vehicle.zeroToHundred },
      { key: 'Powertrain', val: vehicle.fuelType }
    ];

    for (const item of cardSpecs) {
      const cell = document.createElement('div');
      cell.className = 'vehicle-spec-cell';

      const k = document.createElement('span');
      k.className = 'vehicle-spec-key';
      k.textContent = item.key;

      const v = document.createElement('span');
      v.className = 'vehicle-spec-val';
      v.textContent = item.val;

      cell.append(k, v);
      specRow.appendChild(cell);
    }

    const footer = document.createElement('div');
    footer.className = 'vehicle-card-footer';

    const zone = document.createElement('span');
    zone.className = 'vehicle-zone-text';
    zone.textContent = `${vehicle.zone} · ${vehicle.walkTime}`;

    const reserveBtn = document.createElement('button');
    reserveBtn.type = 'button';
    reserveBtn.className = 'text-action';
    reserveBtn.textContent = 'Reserve';
    reserveBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      handlers.onReserveVehicle(vehicle);
    });

    footer.append(zone, reserveBtn);
    bodyWrap.append(head, metaLine, specRow, footer);
    card.append(cutoutStage, bodyWrap);

    card.addEventListener('click', () => handlers.onInspectVehicle(vehicle));
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        handlers.onInspectVehicle(vehicle);
      }
    });

    container.appendChild(card);
  }
}

export function renderBrochurePicker(fieldset, activeSlug, onSelect) {
  const legend = fieldset.querySelector('legend');
  clearChildren(fieldset);
  if (legend) {
    fieldset.appendChild(legend);
  }

  for (const vehicle of FLEET_VEHICLES) {
    const label = document.createElement('label');
    label.className = 'segmented-option';

    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'spotlightVehicle';
    radio.value = vehicle.slug;
    radio.checked = vehicle.slug === activeSlug;
    radio.addEventListener('change', () => {
      if (radio.checked) {
        onSelect(vehicle);
      }
    });

    const text = document.createElement('span');
    text.textContent = vehicle.name;

    label.append(radio, text);
    fieldset.appendChild(label);
  }
}

export function renderBrochureSpotlight(elements, vehicle) {
  elements.description.textContent = vehicle.summary;
  elements.image.src = vehicle.image;
  elements.image.alt = `${vehicle.name} studio three-quarter profile`;
  elements.modelTitle.textContent = vehicle.name;
  elements.rateSummary.textContent = `${formatTenge(vehicle.pricePerDay)} / day · ${formatTenge(vehicle.pricePerMin)} / min · ${vehicle.zone}`;
  elements.reserveBtn.textContent = `Reserve ${vehicle.name}`;

  clearChildren(elements.specSheet);

  const specs = [
    { label: 'Engine', value: vehicle.engine },
    { label: 'Power output', value: `${vehicle.horsepower} hp` },
    { label: '0-100 km/h', value: vehicle.zeroToHundred },
    { label: 'Transmission', value: vehicle.transmission },
    { label: 'Drivetrain', value: vehicle.drivetrain },
    { label: 'Combined economy', value: vehicle.consumption }
  ];

  for (const spec of specs) {
    const item = document.createElement('div');
    item.className = 'brochure-spec-item';

    const lbl = document.createElement('span');
    lbl.className = 'brochure-spec-label';
    lbl.textContent = spec.label;

    const val = document.createElement('span');
    val.className = 'brochure-spec-value';
    val.textContent = spec.value;

    item.append(lbl, val);
    elements.specSheet.appendChild(item);
  }
}

export function populateCarSpecsDrawer(elements, vehicle) {
  elements.classLabel.textContent = `${vehicle.classLabel} · ${vehicle.zone}`;
  elements.image.src = vehicle.image;
  elements.image.alt = `${vehicle.name} three-quarter studio cutout`;
  elements.title.textContent = `${vehicle.brand} ${vehicle.model}`;
  elements.summary.textContent = vehicle.summary;
  elements.dailyRate.textContent = `${formatTenge(vehicle.pricePerDay)} / day`;
  elements.minRate.textContent = `${formatTenge(vehicle.pricePerMin)} / min carsharing rate`;
  elements.bookBtn.textContent = `Reserve ${vehicle.name}`;

  clearChildren(elements.matrix);

  const rows = [
    ['Engine architecture', vehicle.engine],
    ['Horsepower', `${vehicle.horsepower} hp`],
    ['Acceleration (0-100 km/h)', vehicle.zeroToHundred],
    ['Transmission', vehicle.transmission],
    ['Powertrain & fuel', vehicle.fuelType],
    ['Drivetrain', vehicle.drivetrain],
    ['Fuel consumption', vehicle.consumption],
    ['Seating capacity', `${vehicle.seats} adults`],
    ['Astana pickup hub', `${vehicle.zone} (${vehicle.walkTime})`]
  ];

  for (const [label, value] of rows) {
    elements.matrix.appendChild(createMatrixRow(label, value));
  }
}

function createMatrixRow(label, value) {
  const row = document.createElement('div');
  row.className = 'spec-matrix-row';

  const keyEl = document.createElement('span');
  keyEl.className = 'spec-matrix-label';
  keyEl.textContent = label;

  const valEl = document.createElement('span');
  valEl.className = 'spec-matrix-value';
  valEl.textContent = value;

  row.append(keyEl, valEl);
  return row;
}

export function renderBookingsSkeletons(tbody) {
  clearChildren(tbody);
  for (let i = 0; i < 3; i += 1) {
    const tr = document.createElement('tr');
    tr.className = 'skeleton-row';
    const widths = ['2.5rem', '10rem', '9rem', '11rem', '5.5rem', '6rem'];
    for (const width of widths) {
      const td = document.createElement('td');
      const bar = document.createElement('div');
      bar.className = 'skeleton-bar';
      bar.style.width = width;
      td.appendChild(bar);
      tr.appendChild(td);
    }
    tbody.appendChild(tr);
  }
}

export function renderBookingsTable(tbody, emptyContainer, bookings, handlers) {
  clearChildren(tbody);
  clearChildren(emptyContainer);

  if (!bookings.length) {
    emptyContainer.hidden = false;
    const box = document.createElement('div');
    box.className = 'empty-state';

    const title = document.createElement('h3');
    title.className = 'empty-state-title';
    title.textContent = 'No reservations match the current view';

    const copy = document.createElement('p');
    copy.className = 'empty-state-copy';
    copy.textContent =
      'Switch the status filter or create a new reservation from any vehicle in the Astana fleet.';

    const createBtn = document.createElement('button');
    createBtn.type = 'button';
    createBtn.className = 'btn btn-primary btn-compact';
    createBtn.textContent = 'Create reservation';
    createBtn.addEventListener('click', handlers.onCreateNew);

    box.append(title, copy, createBtn);
    emptyContainer.appendChild(box);
    return;
  }

  emptyContainer.hidden = true;

  for (const booking of bookings) {
    const matchedCar = findFleetVehicleByName(booking.car);
    const days = calculateRentalDays(booking.startDate, booking.endDate);

    const tr = document.createElement('tr');
    tr.tabIndex = 0;
    tr.setAttribute('aria-label', `Inspect reservation #${booking.id} for ${booking.customer}`);

    // ID cell
    const idTd = document.createElement('td');
    idTd.className = 'booking-id-cell';
    idTd.textContent = `#${booking.id}`;

    // Car cell
    const carTd = document.createElement('td');
    const carWrap = document.createElement('div');
    carWrap.className = 'booking-car-cell';

    const thumb = document.createElement('img');
    thumb.className = 'booking-car-thumb';
    thumb.src = matchedCar ? matchedCar.image : FALLBACK_CAR_IMAGE;
    thumb.alt = '';
    thumb.width = 96;
    thumb.height = 54;

    const carText = document.createElement('div');
    const carName = document.createElement('span');
    carName.className = 'booking-car-name';
    carName.textContent = booking.car;

    const carSub = document.createElement('span');
    carSub.className = 'booking-car-sub tabular';
    if (matchedCar && days) {
      carSub.textContent = `${formatTenge(matchedCar.pricePerDay * days)} est. (${days}d)`;
    } else if (matchedCar) {
      carSub.textContent = `${formatTenge(matchedCar.pricePerDay)} / day`;
    } else {
      carSub.textContent = 'Custom fleet listing';
    }

    carText.append(carName, carSub);
    carWrap.append(thumb, carText);
    carTd.appendChild(carWrap);

    // Customer cell
    const customerTd = document.createElement('td');
    customerTd.textContent = booking.customer;

    // Schedule cell
    const datesTd = document.createElement('td');
    datesTd.className = 'booking-dates-cell';
    datesTd.textContent = `${booking.startDate} to ${booking.endDate}`;
    if (days) {
      const dur = document.createElement('span');
      dur.className = 'booking-duration-sub';
      dur.textContent = `${days} ${days === 1 ? 'day' : 'days'}`;
      datesTd.appendChild(dur);
    }

    // Status cell
    const statusTd = document.createElement('td');
    statusTd.appendChild(createStatusPill(booking.status));

    // Actions cell
    const actionsTd = document.createElement('td');
    const actionsWrap = document.createElement('div');
    actionsWrap.className = 'booking-actions-cell';

    const viewBtn = document.createElement('button');
    viewBtn.type = 'button';
    viewBtn.className = 'text-action';
    viewBtn.textContent = 'Inspect';
    viewBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      handlers.onInspectBooking(booking.id);
    });

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'text-action';
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      handlers.onEditBooking(booking);
    });

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'text-action text-action-danger';
    deleteBtn.textContent = 'Delete';
    deleteBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      handlers.onDeleteBooking(booking.id);
    });

    actionsWrap.append(viewBtn, editBtn, deleteBtn);
    actionsTd.appendChild(actionsWrap);

    tr.append(idTd, carTd, customerTd, datesTd, statusTd, actionsTd);

    tr.addEventListener('click', () => handlers.onInspectBooking(booking.id));
    tr.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        handlers.onInspectBooking(booking.id);
      }
    });

    tbody.appendChild(tr);
  }
}

export function createStatusPill(status) {
  const pill = document.createElement('span');
  const normalized = String(status || 'pending').toLowerCase();
  const allowed = ['confirmed', 'pending', 'cancelled'].includes(normalized)
    ? normalized
    : 'pending';
  pill.className = `status-pill status-${allowed}`;
  pill.textContent = normalized;
  return pill;
}

export function populateBookingDetailDrawer(elements, booking) {
  const matchedCar = findFleetVehicleByName(booking.car);
  const days = calculateRentalDays(booking.startDate, booking.endDate);

  const normalizedStatus = String(booking.status || 'pending').toLowerCase();
  elements.statusPill.className = `status-pill status-${
    ['confirmed', 'pending', 'cancelled'].includes(normalizedStatus)
      ? normalizedStatus
      : 'pending'
  }`;
  elements.statusPill.textContent = normalizedStatus;

  elements.image.src = matchedCar ? matchedCar.image : FALLBACK_CAR_IMAGE;
  elements.image.alt = `${booking.car} studio profile`;
  elements.title.textContent = `Reservation #${booking.id}`;
  elements.subtitle.textContent = `${booking.car} reserved for ${booking.customer}`;

  clearChildren(elements.matrix);

  const rows = [
    ['Reservation ID', `#${booking.id}`],
    ['Customer', booking.customer],
    ['Vehicle', booking.car],
    ['Pickup date', booking.startDate],
    ['Return date', booking.endDate],
    ['Duration', days ? `${days} ${days === 1 ? 'day' : 'days'}` : 'Custom schedule'],
    ['Status', normalizedStatus]
  ];

  if (matchedCar) {
    if (days) {
      rows.push(['Estimated rental total', formatTenge(matchedCar.pricePerDay * days)]);
    }
    rows.push(['Engine & output', `${matchedCar.engine} (${matchedCar.horsepower} hp)`]);
    rows.push(['Transmission & drive', `${matchedCar.transmission} · ${matchedCar.drivetrain}`]);
    rows.push(['Astana pickup zone', matchedCar.zone]);
  }

  for (const [label, value] of rows) {
    elements.matrix.appendChild(createMatrixRow(label, value));
  }
}

export function updateFormVehiclePreview(elements, carInputValue) {
  const matched = findFleetVehicleByName(carInputValue);
  if (!matched) {
    elements.container.hidden = true;
    return;
  }

  elements.container.hidden = false;
  elements.title.textContent = `${matched.name} · ${matched.classLabel}`;
  elements.rate.textContent = `${formatTenge(matched.pricePerDay)} / day · ${matched.horsepower} hp · ${matched.transmission}`;
  elements.img.src = matched.image;
  elements.img.alt = matched.name;
}

export function showServerBanner(bannerElements, status, message) {
  bannerElements.code.textContent = `HTTP ${status}`;
  bannerElements.message.textContent = message;
  bannerElements.container.hidden = false;
}

export function hideServerBanner(bannerElements) {
  bannerElements.container.hidden = true;
}

export function showToast(toastRegion, { title, message, variant = 'default' }) {
  const card = document.createElement('div');
  card.className = `toast-card${variant === 'error' ? ' toast-card-error' : ''}${
    variant === 'success' ? ' toast-card-success' : ''
  }`;
  card.setAttribute('role', variant === 'error' ? 'alert' : 'status');

  const content = document.createElement('div');
  content.className = 'toast-content';

  const heading = document.createElement('span');
  heading.className = 'toast-heading';
  heading.textContent = title;

  const body = document.createElement('span');
  body.className = 'toast-message';
  body.textContent = message;

  content.append(heading, body);

  const dismiss = document.createElement('button');
  dismiss.type = 'button';
  dismiss.className = 'toast-dismiss';
  dismiss.setAttribute('aria-label', 'Dismiss notification');
  dismiss.innerHTML = '&times;';

  const removeCard = () => {
    if (card.parentNode) {
      card.parentNode.removeChild(card);
    }
  };

  dismiss.addEventListener('click', removeCard);
  card.append(content, dismiss);
  toastRegion.appendChild(card);

  window.setTimeout(removeCard, variant === 'error' ? 7500 : 4500);
}
