
const botaoPerfil = document.getElementById('botaoPerfil');
const menuPerfil = document.getElementById('menuPerfil');

const botaoCodigoCliente = document.getElementById('botaoCodigoCliente');
const formularioCliente = document.getElementById('formularioCliente');

if (botaoPerfil && menuPerfil) {
    botaoPerfil.addEventListener('click', function () {
        menuPerfil.hidden = !menuPerfil.hidden;

        botaoPerfil.setAttribute(
            'aria-expanded',
            String(!menuPerfil.hidden)
        );
    });
}

if (botaoCodigoCliente && formularioCliente) {
    botaoCodigoCliente.addEventListener('click', function () {
        formularioCliente.hidden = !formularioCliente.hidden;

        botaoCodigoCliente.setAttribute(
            'aria-expanded',
            String(!formularioCliente.hidden)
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
