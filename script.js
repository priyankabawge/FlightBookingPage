
const searchBtn = document.getElementById("searchBtn");
const resultDiv = document.getElementById("flightResults");
const bookingModuleContainer = document.getElementById("bookingModuleContainer");
const searchFormLayout = document.getElementById("searchFormLayout");
const checkoutFormLayout = document.getElementById("checkoutFormLayout");
const paymentFormLayout = document.getElementById("paymentFormLayout");
const confirmationLayout = document.getElementById("confirmationLayout");

const backToResultsBtn = document.getElementById("backToResultsBtn");
const backToPassengerBtn = document.getElementById("backToPassengerBtn");
const pageHeader = document.getElementById("pageHeader");
const editorialTextColumn = document.getElementById("editorialTextColumn");

let globalFetchedFlights = []; 
let activeSelectedFlightData = {};

searchBtn.addEventListener("click", async function(e) {
    e.preventDefault();

    const fromInput = document.getElementById("fromCity").value.trim().toLowerCase();
    const toInput = document.getElementById("toCity").value.trim().toLowerCase();
    const passengersInput = document.getElementById("passengersSelect").value;
    const travelClassInput = document.getElementById("classSelect").value;
    
    if (!fromInput || !toInput) {
        resultDiv.innerHTML = `
            <div class="col-12 text-center text-dark mt-4">
                <div class="p-3 rounded-3 bg-white border border-warning d-inline-block shadow-sm">
                     <h6 class="m-0 text-dark">⚠️ Missing parameters. Please complete structural origin & target fields.</h6>
                </div>
            </div>`;
        return;
    }

    resultDiv.innerHTML = `<div class="text-center col-12 my-5"><h5 class="shimmer-text">Analyzing Live Flight Data Indexes...</h5></div>`;

    try {
        const response = await fetch("https://api.flightapi.io/schedule/v2/6a16dfd3fc34b6626e99595f?mode=dep&iata=HYD&year=2026&month=5&day=27&page=4");
        const jsonResponse = await response.json();

        const datasetOriginCity = jsonResponse.data?.header?.departureAirport?.city?.toLowerCase() || "hyderabad";
        const datasetOriginIata = jsonResponse.data?.header?.departureAirport?.fs?.toLowerCase() || "hyd";

        if (fromInput !== datasetOriginCity && fromInput !== datasetOriginIata) {
            resultDiv.innerHTML = `
                <div class="col-12 text-center mt-4">
                    <div class="card card-booking p-4 d-inline-block text-start max-w-md bg-white">
                        <h5 class="text-dark fw-bold mb-2">Origin Code Context Unserviced</h5>
                        <p class="text-muted small m-0">This active pipeline deployment targets schedules specifically departing out of <strong>Hyderabad (HYD)</strong> sector terminals.</p>
                    </div>
                </div>`;
            return;
        }

        globalFetchedFlights = jsonResponse.data?.flights || [];

        const filteredFlights = globalFetchedFlights.filter(flight => {
            return flight.airport?.city?.toLowerCase() === toInput || 
                   flight.airport?.fs?.toLowerCase() === toInput;
        });

        resultDiv.innerHTML = "";

        if (filteredFlights.length === 0) {
            resultDiv.innerHTML = `
                <div class="col-12 text-center mt-4">
                     <div class="card card-booking p-4 d-inline-block text-start bg-white">
                        <h5 class="text-danger fw-bold mb-2">Destination Unreachable</h5>
                        <p class="text-muted small m-0">No automated departure records map tracking targeting that sector matrix routing index today.</p>
                     </div>
                </div>`;
            return;
        }

        filteredFlights.forEach((flight, index) => {
            const displayClass = travelClassInput === "Any" ? (Math.random() > 0.35 ? "Economy" : "Business") : travelClassInput;
            const displayPassengers = passengersInput === "Any" ? Math.floor(Math.random() * 4) + 1 : passengersInput;
            const simulatedPrice = displayClass === "Business" ? "₹16,400" : "₹4,800";
            const flightCodeStr = `${flight.carrier?.fs || '6E'}-${flight.carrier?.flightNumber || '101'}`;

            resultDiv.innerHTML += `
            <div class="col-12 col-md-6 col-lg-4">
                <div class="card flight-card p-4 shadow-sm border">
                    <div class="d-flex justify-content-between align-items-center mb-3">
                        <h5 class="text-dark fw-bold mb-0">${flight.carrier?.name || 'Airline'}</h5>
                        <span class="badge ${displayClass === 'Business' ? 'bg-dark text-white' : 'bg-light text-dark border'} px-2.5 py-1.5 rounded-3 small fw-bold" style="font-size:0.75rem;">${displayClass}</span>
                    </div>
                    
                    <div class="d-flex align-items-center mb-3">
                        <span class="fw-bold text-dark fs-5">HYD</span>
                        <span class="text-muted mx-3">&rarr;</span>
                        <span class="fw-bold text-primary fs-5">${(flight.airport?.fs || 'DEST').toUpperCase()}</span>
                    </div>
                    
                    <div class="row g-2 mb-3 bg-light p-2.5 rounded-3 text-center" style="font-size: 0.85rem;">
                        <div class="col-6 border-end">
                            <span class="text-muted d-block small" style="font-size:0.7rem; font-weight:600;">DEPARTURE</span>
                            <strong class="text-dark">${flight.departureTime?.timeAMPM || 'N/A'}</strong>
                        </div>
                        <div class="col-6">
                            <span class="text-muted d-block small" style="font-size:0.7rem; font-weight:600;">ARRIVAL</span>
                            <strong class="text-dark">${flight.arrivalTime?.timeAMPM || 'N/A'}</strong>
                        </div>
                    </div>

                    <p class="mb-1 text-muted small" style="font-size:0.8rem;"><strong>Sector Hub:</strong> ${flight.airport?.city || 'Unknown'}</p>
                    <p class="mb-1 text-muted small" style="font-size:0.8rem;"><strong>Transit Index:</strong> ${flightCodeStr}</p>
                    
                    ${flight.operatedBy ? `<div class="mt-2 alert alert-secondary py-1 px-2 border-0 mb-3" style="font-size:0.75rem;">ℹ️ ${flight.operatedBy}</div>` : ''}
                    
                    <hr class="my-3 opacity-50">
                    
                    <div class="d-flex justify-content-between align-items-center">
                        <div>
                            <span class="text-muted d-block" style="font-size:0.7rem; font-weight:600;">EST FARE</span>
                            <h5 class="text-dark fw-bold m-0">${simulatedPrice}</h5>
                        </div>
                        <button class="btn btn-book-now px-4 py-2 shadow-sm" onclick="initializeCheckout('${flight.carrier?.name}', '${flight.airport?.city}', '${flight.airport?.fs}', '${flight.departureTime?.timeAMPM}', '${simulatedPrice}', '${displayClass}', '${displayPassengers}', '${flightCodeStr}')">Select Option</button>
                    </div>
                </div>
            </div>`;
        });

    } catch (error) {
        console.error("Critical Runtime System Catch:", error);
        resultDiv.innerHTML = `
            <div class="col-12 text-center text-danger mt-4">
                <div class="p-3 rounded-3 bg-white border border-danger d-inline-block shadow-sm">
                    <h6 class="m-0 text-dark">Network Sync Failure. API connection failed to parse dynamic stream parameters.</h6>
                </div>
            </div>`;
    }
});

function initializeCheckout(airline, city, code, time, price, travelClass, passengers, flightCode) {
    activeSelectedFlightData = { airline, city, code, time, price, travelClass, passengers, flightCode };

    bookingModuleContainer.classList.add('fade-out');
    setTimeout(() => {
        editorialTextColumn.classList.add('d-none');
        
        searchFormLayout.classList.add('d-none');
        resultDiv.classList.add('d-none');
        checkoutFormLayout.classList.remove('d-none');

        document.getElementById("selectedFlightSummary").innerHTML = `
            <div class="row g-2">
                <div class="col-sm-6 col-md-3"><strong>Carrier Vector:</strong><br><span class="text-primary">${airline}</span></div>
                <div class="col-sm-6 col-md-3"><strong>Sector Track:</strong><br>HYD &rarr; ${code.toUpperCase()} (${city})</div>
                <div class="col-sm-6 col-md-3"><strong>Allocation Block:</strong><br>${time} | ${travelClass}</div>
                <div class="col-sm-6 col-md-3 text-md-end"><strong>Gross Aggregate (${passengers} Pax):</strong><br><span class="text-dark fw-bold fs-5">${price}</span></div>
            </div>
        `;

        bookingModuleContainer.classList.remove('fade-out');
    }, 250);
}

document.getElementById('passengerDataForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    bookingModuleContainer.classList.add('fade-out');
    setTimeout(() => {
        checkoutFormLayout.classList.add('d-none');
        paymentFormLayout.classList.remove('d-none');
        
        bookingModuleContainer.classList.remove('fade-out');
    }, 250);
});

function switchPaymentView(viewType) {
    const methodCards = document.querySelectorAll('.payment-method-card');
    methodCards.forEach(card => card.classList.remove('active'));
    event.currentTarget.classList.add('active');

    if (viewType === 'cardPayment') {
        document.getElementById('cardPaymentLayout').classList.remove('d-none');
        document.getElementById('upiPaymentLayout').classList.add('d-none');
    } else {
        document.getElementById('cardPaymentLayout').classList.add('d-none');
        document.getElementById('upiPaymentLayout').classList.remove('d-none');
    }
}

document.getElementById('cardPaymentForm').addEventListener('submit', handleFinalConfirmation);
document.getElementById('upiPaymentForm').addEventListener('submit', handleFinalConfirmation);

function handleFinalConfirmation(e) {
    e.preventDefault();

    const firstName = document.getElementById('passFirstName').value.trim();
    const lastName = document.getElementById('passLastName').value.trim();
    
    bookingModuleContainer.classList.add('fade-out');
    setTimeout(() => {
        paymentFormLayout.classList.add('d-none');
        confirmationLayout.classList.remove('d-none');

        document.getElementById('confAirline').innerText = activeSelectedFlightData.airline;
        document.getElementById('confName').innerText = `${firstName} ${lastName}`.toUpperCase();
        document.getElementById('confClass').innerText = activeSelectedFlightData.travelClass;
        document.getElementById('confCode').innerText = activeSelectedFlightData.flightCode;
        document.getElementById('confDest').innerText = `${activeSelectedFlightData.code.toUpperCase()} (${activeSelectedFlightData.city})`;
        document.getElementById('confTime').innerText = activeSelectedFlightData.time;
        
        document.getElementById('confPnr').innerText = 'SKYL' + Math.floor(1000 + Math.random() * 9000);
        document.getElementById('confSeat').innerText = Math.floor(1 + Math.random() * 30) + ['A','B','C','D','E','F'][Math.floor(Math.random() * 6)];

        bookingModuleContainer.classList.remove('fade-out');
    }, 250);
}

backToResultsBtn.addEventListener("click", function() {
    bookingModuleContainer.classList.add('fade-out');
    setTimeout(() => {
        editorialTextColumn.classList.remove('d-none');
        checkoutFormLayout.classList.add('d-none');
        searchFormLayout.classList.remove('d-none');
        resultDiv.classList.remove('d-none');
        bookingModuleContainer.classList.remove('fade-out');
    }, 250);
});

backToPassengerBtn.addEventListener("click", function() {
    bookingModuleContainer.classList.add('fade-out');
    setTimeout(() => {
        paymentFormLayout.classList.add('d-none');
        checkoutFormLayout.classList.remove('d-none');
        bookingModuleContainer.classList.remove('fade-out');
    }, 250);
});