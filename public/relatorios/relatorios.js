const coresAtivos = [
    '#18c990',
    '#078cf0',
    '#6746c8',
    '#f6b800',
    '#19a4b8',
    '#506b91',
    '#9aaec6'
];

const nomesAtivos = [
    'PETR4',
    'VALE3',
    'ITUB4',
    'BBAS3',
    'WEGE3',
    'BBDC4',
    'SUZB3',
    'PRIO3',
    'RADL3',
    'VIVT3',
    'CPLE6',
    'EGIE3',
    'MGLU3'
];

const variacoes = [
    12.6,
    8.9,
    6.8,
    6.3,
    4.8,
    3.7,
    2.7,
    2.2,
    -2.7,
    -3.2,
    -4.1,
    -6.8,
    -8.5
];

const ctxRelatorioBarras = document.getElementById(
    'relatorioGraficoBarras'
);

const ctxRelatorioRosca = document.getElementById(
    'relatorioGraficoRosca'
);

if (ctxRelatorioBarras) {
    new Chart(ctxRelatorioBarras, {
        type: 'bar',

        data: {
            labels: nomesAtivos,

            datasets: [{
                label: 'Variação nos últimos 30 dias',
                data: variacoes,

                backgroundColor: function (context) {
                    return context.raw >= 0
                        ? '#20b875'
                        : '#e65360';
                },

                borderRadius: 2,
                borderSkipped: false
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    display: false
                }
            },

            scales: {
                x: {
                    ticks: {
                        color: '#52605a',
                        maxRotation: 45,
                        minRotation: 45,
                        font: {
                            size: 9
                        }
                    },

                    grid: {
                        display: false
                    }
                },

                y: {
                    min: -10,
                    max: 15,

                    ticks: {
                        color: '#52605a',

                        callback: function (valor) {
                            return valor + '%';
                        }
                    },

                    grid: {
                        color: '#e2e8e5'
                    }
                }
            }
        }
    });
}

if (ctxRelatorioRosca) {
    new Chart(ctxRelatorioRosca, {
        type: 'doughnut',

        data: {
            labels: [
                'PETR4',
                'VALE3',
                'ITUB4',
                'BBAS3',
                'WEGE3',
                'ABEV3',
                'Outros'
            ],

            datasets: [{
                data: [
                    24.78,
                    18.00,
                    12.00,
                    10.00,
                    8.00,
                    7.22,
                    20.00
                ],

                backgroundColor: coresAtivos,
                borderWidth: 2,
                borderColor: '#ffffff'
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '48%',

            plugins: {
                legend: {
                    position: 'right',

                    labels: {
                        color: '#52605a',
                        padding: 10,
                        boxWidth: 9,
                        boxHeight: 9,
                        usePointStyle: true,

                        font: {
                            size: 10
                        }
                    }
                }
            }
        }
    });
}

const botaoPerfil = document.getElementById('botaoPerfil');
const menuPerfil = document.getElementById('menuPerfil');

const botaoCodigoCliente = document.getElementById('botaoCodigoCliente');
const formularioCliente = document.getElementById('formularioCliente');

if (botaoPerfil && menuPerfil) {
    botaoPerfil.addEventListener('click', function () {
        menuPerfil.hidden = !menuPerfil.hidden;

        botaoPerfil.setAttribute(
            'aria-expanded',
            !menuPerfil.hidden
        );
    });
}

if (botaoCodigoCliente && formularioCliente) {
    botaoCodigoCliente.addEventListener('click', function () {
        formularioCliente.hidden = !formularioCliente.hidden;

        botaoCodigoCliente.setAttribute(
            'aria-expanded',
            !formularioCliente.hidden
        );
    });
}

if (formularioCliente) {
    formularioCliente.addEventListener('submit', function (event) {
        event.preventDefault();

        const codigo = document.getElementById('codigoCliente').value.trim();

        if (codigo === '001') {
            window.location.href = 'dashboard-cliente-1.html';
        } else if (codigo === '002') {
            window.location.href = 'dashboard-cliente-2.html';
        } else {
            alert('Código do cliente inválido!');
        }
    });
}

const botaoExportar = document.querySelector('.btn-exportar');

if (botaoExportar) {
    botaoExportar.addEventListener('click', function () {
        window.print();
    });
}