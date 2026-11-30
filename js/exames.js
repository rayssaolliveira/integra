
/*  INTEGRA SAÚDE - SISTEMA DE EXAMES */

const exams = [
    {
        id: 1,
        name: "Hemograma Completo",
        description: "Avaliação das células sanguíneas, auxiliando na identificação de alterações no sangue.",
        price: 45.00,
        icon: "🩸"
    },
    {
        id: 2,
        name: "Glicemia em Jejum",
        description: "Exame utilizado para medir os níveis de glicose presentes no sangue.",
        price: 25.00,
        icon: "🧪"
    },
    {
        id: 3,
        name: "Colesterol Total",
        description: "Avaliação dos níveis de colesterol para acompanhamento da saúde cardiovascular.",
        price: 35.00,
        icon: "❤️"
    },
    {
        id: 4,
        name: "Vitamina D",
        description: "Exame que verifica a concentração de vitamina D no organismo.",
        price: 60.00,
        icon: "☀️"
    },
    {
        id: 5,
        name: "TSH",
        description: "Avaliação de um hormônio relacionado ao funcionamento da tireoide.",
        price: 40.00,
        icon: "🔬"
    },
    {
        id: 6,
        name: "Ureia e Creatinina",
        description: "Exames utilizados para auxiliar na avaliação da função renal.",
        price: 50.00,
        icon: "🧬"
    }
];

const availableTimes = [
    "08:00",
    "08:30",
    "09:00",
    "09:30",
    "10:00",
    "10:30",
    "11:00",
    "13:00",
    "13:30",
    "14:00",
    "14:30",
    "15:00",
    "15:30",
    "16:00"
];

const STORAGE_APPOINTMENTS = "integraAppointments";
const STORAGE_PENDING = "integraPendingAppointment";

const currency = value =>
    Number(value).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });

function getAppointments() {
    return JSON.parse(localStorage.getItem(STORAGE_APPOINTMENTS) || "[]");
}

function saveAppointments(appointments) {
    localStorage.setItem(
        STORAGE_APPOINTMENTS,
        JSON.stringify(appointments)
    );
}

function getToday() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function formatDate(date) {
    return new Date(date + "T00:00:00").toLocaleDateString("pt-BR");
}


/* PÁGINA DE EXAMES */

const examList = document.getElementById("examList");

if (examList) {

    // Exibe os exames disponíveis

    examList.innerHTML = exams.map(exam => `
        <article class="exam-card">

            <div class="exam-icon">${exam.icon}</div>

            <h3>${exam.name}</h3>

            <p>${exam.description}</p>

            <span class="exam-price">
                ${currency(exam.price)}
            </span>

            <button
                class="primary-button"
                type="button"
                data-exam-id="${exam.id}">
                Agendar exame
            </button>

        </article>
    `).join("");


    // Seleção do exame

    const bookingSection = document.getElementById("bookingSection");
    const selectedExamInfo = document.getElementById("selectedExamInfo");
    const bookingForm = document.getElementById("bookingForm");
    const appointmentDate = document.getElementById("appointmentDate");
    const appointmentTime = document.getElementById("appointmentTime");

    let selectedExam = null;

    examList.addEventListener("click", function(event) {

        const button = event.target.closest("[data-exam-id]");

        if (!button) return;

        const examId = Number(button.dataset.examId);

        selectedExam = exams.find(exam => exam.id === examId);

        selectedExamInfo.innerHTML = `
            <strong>${selectedExam.name}</strong><br>
            Valor: ${currency(selectedExam.price)}
        `;

        appointmentDate.value = "";
        appointmentDate.min = getToday();

        appointmentTime.innerHTML = `
            <option value="">Selecione uma data primeiro</option>
        `;

        bookingSection.classList.remove("hidden");

        bookingSection.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    });


    // Atualização dos horários conforme a data

    appointmentDate.addEventListener("change", function() {

        const selectedDate = appointmentDate.value;

        appointmentTime.innerHTML = "";

        if (!selectedDate) {
            appointmentTime.innerHTML =
                '<option value="">Selecione uma data primeiro</option>';
            return;
        }

        const option = document.createElement("option");
        option.value = "";
        option.textContent = "Escolha um horário";
        appointmentTime.appendChild(option);

        availableTimes.forEach(time => {

            const timeOption = document.createElement("option");

            timeOption.value = time;
            timeOption.textContent = time;

            appointmentTime.appendChild(timeOption);
        });
    });


    // Encaminhamento para pagamento

    bookingForm.addEventListener("submit", function(event) {

        event.preventDefault();

        if (!selectedExam) {
            alert("Selecione um exame.");
            return;
        }

        const date = appointmentDate.value;
        const time = appointmentTime.value;

        if (!date || !time) {
            alert("Selecione a data e o horário do exame.");
            return;
        }

        if (date < getToday()) {
            alert("Escolha uma data válida.");
            return;
        }

        const pendingAppointment = {
            examId: selectedExam.id,
            examName: selectedExam.name,
            price: selectedExam.price,
            date: date,
            time: time,
            patient: sessionStorage.getItem("patientName") || "Paciente"
        };

        localStorage.setItem(
            STORAGE_PENDING,
            JSON.stringify(pendingAppointment)
        );

        window.location.href = "pagamento.html";
    });


    // Fechar painel de agendamento

    document.getElementById("closeBooking").addEventListener("click", function() {
        bookingSection.classList.add("hidden");
    });


    /*  ÁREA MEUS EXAMES */

    const myExamsButton = document.getElementById("myExamsButton");
    const myExamsSection = document.getElementById("myExamsSection");
    const appointmentsList = document.getElementById("appointmentsList");

    function renderAppointments() {

        const appointments = getAppointments();

        if (appointments.length === 0) {

            appointmentsList.innerHTML = `
                <div class="empty-state">
                    <h3>Você ainda não possui exames agendados.</h3>
                    <p>Quando um pagamento for aprovado, seu exame aparecerá aqui.</p>
                </div>
            `;

            return;
        }

        appointmentsList.innerHTML = appointments.map(appointment => `
            <article class="appointment-card">

                <h3>${appointment.examName}</h3>

                <div class="appointment-details">

                    <p>
                        <strong>Paciente:</strong>
                        ${appointment.patient}
                    </p>

                    <p>
                        <strong>Valor:</strong>
                        ${currency(appointment.price)}
                    </p>

                    <p>
                        <strong>Data:</strong>
                        ${formatDate(appointment.date)}
                    </p>

                    <p>
                        <strong>Horário:</strong>
                        ${appointment.time}
                    </p>

                </div>

                <span class="status">Pagamento aprovado · Agendado</span>

            </article>
        `).join("");
    }

    myExamsButton.addEventListener("click", function() {

        renderAppointments();

        myExamsSection.classList.remove("hidden");

        myExamsSection.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    });

    document.getElementById("closeMyExams").addEventListener("click", function() {
        myExamsSection.classList.add("hidden");
    });

}


/*  PÁGINA DE PAGAMENTO */

const paymentForm = document.getElementById("paymentForm");

if (paymentForm) {

    const paymentSummary = document.getElementById("paymentSummary");
    const paymentTotal = document.getElementById("paymentTotal");
    const paymentMessage = document.getElementById("paymentMessage");
    const paymentMethod = document.getElementById("paymentMethod");
    const declinePayment = document.getElementById("declinePayment");

    const pendingAppointment = JSON.parse(
        localStorage.getItem(STORAGE_PENDING) || "null"
    );

    // Verifica se existe um agendamento pendente

    if (!pendingAppointment) {

        paymentForm.classList.add("hidden");

        paymentSummary.innerHTML = `
            <p>Nenhum agendamento pendente foi encontrado.</p>
            <p>Volte à página de exames e escolha um exame.</p>
        `;

    } else {

        paymentSummary.innerHTML = `
            <p><strong>Paciente:</strong> ${pendingAppointment.patient}</p>
            <p><strong>Exame:</strong> ${pendingAppointment.examName}</p>
            <p><strong>Data:</strong> ${formatDate(pendingAppointment.date)}</p>
            <p><strong>Horário:</strong> ${pendingAppointment.time}</p>
        `;

        paymentTotal.textContent = currency(pendingAppointment.price);


        // Simular aprovação

        paymentForm.addEventListener("submit", function(event) {

            event.preventDefault();

            if (!paymentMethod.value) {
                paymentMessage.textContent =
                    "Selecione uma forma de pagamento.";
                paymentMessage.className = "feedback error";
                return;
            }

            const appointments = getAppointments();

            const confirmedAppointment = {
                ...pendingAppointment,
                paymentMethod: paymentMethod.value,
                status: "Agendado",
                paymentStatus: "Aprovado",
                id: Date.now()
            };

            appointments.push(confirmedAppointment);

            saveAppointments(appointments);

            localStorage.removeItem(STORAGE_PENDING);

            paymentForm.classList.add("hidden");

            paymentMessage.textContent =
                "Pagamento aprovado! Seu exame foi agendado com sucesso.";

            paymentMessage.className = "feedback success";

            setTimeout(function() {
                window.location.href = "exames.html";
            }, 1800);

        });


        // Simular recusa

        declinePayment.addEventListener("click", function() {

            paymentMessage.textContent =
                "Pagamento recusado. Seu exame não foi agendado. Você pode tentar novamente.";

            paymentMessage.className = "feedback error";
        });

    }

}
