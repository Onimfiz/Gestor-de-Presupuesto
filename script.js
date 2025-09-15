function Movimiento(nombre, tipo, valor) {
    this.nombre = nombre;
    this.tipo = tipo;
    this.valor = parseFloat(valor);
    this.fecha = new Date().toLocaleDateString();
    this.id = Date.now() + Math.random();
}

Movimiento.prototype.esIngreso = function() {
    return this.tipo === 'ingreso';
};

Movimiento.prototype.esGasto = function() {
    return this.tipo === 'egreso';
};

Movimiento.prototype.formatear = function() {
    if (this.esIngreso()) {
        return this.nombre + ': +$' + this.valor.toFixed(2);
    } else {
        return this.nombre + ': -$' + this.valor.toFixed(2);
    }
};

function Presupuesto() {
    this.movimientos = [];
    this.meta = 0;
}

Presupuesto.prototype.agregarMovimiento = function(movimiento) {
    if (movimiento instanceof Movimiento) {
        this.movimientos.push(movimiento);
        return true;
    }
    return false;
};

Presupuesto.prototype.calcularIngresos = function() {
    let total = 0;
    for (let i = 0; i < this.movimientos.length; i++) {
        if (this.movimientos[i].esIngreso()) {
            total += this.movimientos[i].valor;
        }
    }
    return total;
};

Presupuesto.prototype.calcularGastos = function() {
    let total = 0;
    for (let i = 0; i < this.movimientos.length; i++) {
        if (this.movimientos[i].esGasto()) {
            total += this.movimientos[i].valor;
        }
    }
    return total;
};

Presupuesto.prototype.obtenerBalance = function() {
    return this.calcularIngresos() - this.calcularGastos();
};

Presupuesto.prototype.obtenerResumen = function() {
    return {
        totalIngresos: this.calcularIngresos(),
        totalGastos: this.calcularGastos(),
        balance: this.obtenerBalance(),
        cantidadMovimientos: this.movimientos.length
    };
};

//HU1
Presupuesto.prototype.analizarPorCategoria = function() {
    const analisis = {};
    
    for (let i = 0; i < this.movimientos.length; i++) {
        let categoria;
        if (this.movimientos[i] instanceof Ingreso) {
            categoria = this.movimientos[i].fuente;
        } else if (this.movimientos[i] instanceof Egreso) {
            categoria = this.movimientos[i].categoria;
        } else {
            categoria = this.movimientos[i].tipo;
        }
        
        if (!analisis[categoria]) {
            analisis[categoria] = { total: 0, movimientos: [] };
        }
        
        analisis[categoria].total += this.movimientos[i].valor;
        analisis[categoria].movimientos.push(this.movimientos[i]);
    }
    
    return analisis;
};

// HU2
Presupuesto.prototype.verificarMeta = function() {
    if (this.meta === 0) return null;
    
    const balance = this.obtenerBalance();
    
    return {
        meta: this.meta,
        actual: balance,
        cumplida: balance >= this.meta
    };
};

function Ingreso(nombre, valor, fuente) {
    Movimiento.call(this, nombre, 'ingreso', valor);
    this.fuente = fuente;
}
//Aplicando herencia
Ingreso.prototype = Object.create(Movimiento.prototype);
Ingreso.prototype.constructor = Ingreso;

Ingreso.prototype.esFijo = function() {
    if (this.fuente === 'salario' || this.fuente === 'pension' || this.fuente === 'renta') {
        return true;
    }
    return false;
};

Ingreso.prototype.formatear = function() {
    let tipoTexto = "Variable";
    if (this.esFijo()) {
        tipoTexto = "Fijo";
    }
    return "💰 " + this.nombre + ": +$" + this.valor.toFixed(2) + " (" + this.fuente + " - " + tipoTexto + ")";
};

// Constructor Egreso con herencia
function Egreso(nombre, valor, categoria) {
    Movimiento.call(this, nombre, 'egreso', valor);
    this.categoria = categoria;
}

Egreso.prototype = Object.create(Movimiento.prototype);
Egreso.prototype.constructor = Egreso;

Egreso.prototype.esEsencial = function() {
    if (this.categoria === 'vivienda' || this.categoria === 'comida' || this.categoria === 'transporte' || this.categoria === 'salud') {
        return true;
    }
    return false;
};

Egreso.prototype.formatear = function() {
    let icono = "🛍️";
    if (this.esEsencial()) {
        icono = "🏠";
    }
    return icono + " " + this.nombre + ": -$" + this.valor.toFixed(2) + " (" + this.categoria + ")";
};


const presupuesto = new Presupuesto();

document.getElementById('movimientoForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const tipo = document.getElementById('tipoMovimiento').value;
    const nombre = document.getElementById('nombreMovimiento').value;
    const valor = parseFloat(document.getElementById('valorMovimiento').value);
    
    let movimiento;
    
    if (tipo === 'ingreso') {
        const fuente = document.getElementById('fuenteIngreso').value;
        movimiento = new Ingreso(nombre, valor, fuente);
    } else if (tipo === 'egreso') {
        const categoria = document.getElementById('categoriaEgreso').value;
        movimiento = new Egreso(nombre, valor, categoria);
    }
    
    if (presupuesto.agregarMovimiento(movimiento)) {
        actualizarUI();
        limpiarFormulario();
        console.log('Movimiento agregado: ' + movimiento.formatear());
    }
});

//Uso de if/else
document.getElementById('tipoMovimiento').addEventListener('change', function() {
    const tipo = this.value;
    const campoFuente = document.getElementById('campoFuente');
    const campoCategoria = document.getElementById('campoCategoria');
    
    if (tipo === 'ingreso') {
        campoFuente.classList.remove('hidden');
        campoCategoria.classList.add('hidden');
    } else if (tipo === 'egreso') {
        campoFuente.classList.add('hidden');
        campoCategoria.classList.remove('hidden');
    }
});

function actualizarUI() {
    const resumen = presupuesto.obtenerResumen();
    
    document.getElementById('totalIngresos').textContent = '$' + resumen.totalIngresos.toFixed(2);
    document.getElementById('totalGastos').textContent = '$' + resumen.totalGastos.toFixed(2);
    document.getElementById('balance').textContent = '$' + resumen.balance.toFixed(2);
    
    mostrarMovimientos();
    mostrarAnalisisCategoria();
    mostrarDemoPrototipos();
    verificarAlertas();
}

//Visualizacion de Movimientos
function mostrarMovimientos() {
    const lista = document.getElementById('listaMovimientos');
    lista.innerHTML = '';
    
    if (presupuesto.movimientos.length === 0) {
        lista.innerHTML = '<p>No hay movimientos registrados</p>';
        return;
    }
    
    //Ultimos 10 movimientos
    let inicio = presupuesto.movimientos.length - 10;
    if (inicio < 0) inicio = 0;
    
    for (let i = presupuesto.movimientos.length - 1; i >= inicio; i--) {
        const mov = presupuesto.movimientos[i];
        const div = document.createElement('div');
        
        if (mov.esIngreso()) {
            div.className = 'movimiento ingreso';
        } else {
            div.className = 'movimiento egreso';
        }
        
        div.innerHTML = '<div><strong>' + mov.formatear() + '</strong><br><small>' + mov.fecha + '</small></div><div><small>' + mov.constructor.name + '</small></div>';
        lista.appendChild(div);
    }
}

// HU1
function mostrarAnalisisCategoria() {
    const container = document.getElementById('analisisCategoria');
    const analisis = presupuesto.analizarPorCategoria();
    
    container.innerHTML = '';
    
    const categorias = Object.keys(analisis);
    if (categorias.length === 0) {
        container.innerHTML = '<p>No hay datos para analizar</p>';
        return;
    }
    
    for (let i = 0; i < categorias.length; i++) {
        const categoria = categorias[i];
        const datos = analisis[categoria];
        
        const div = document.createElement('div');
        div.className = 'movimiento';
        div.innerHTML = '<div><strong>' + categoria.charAt(0).toUpperCase() + categoria.slice(1) + '</strong><br><small>' + datos.movimientos.length + ' movimiento(s)</small></div><div><strong>$' + datos.total.toFixed(2) + '</strong></div>';
        container.appendChild(div);
    }
}

//Usando Instanceof
function mostrarDemoPrototipos() {
    const container = document.getElementById('demoPrototipos');
    
    if (presupuesto.movimientos.length === 0) {
        container.innerHTML = '<p>Agrega movimientos para ver la demostración</p>';
        return;
    }
    
    const ultimo = presupuesto.movimientos[presupuesto.movimientos.length - 1];
    
    let metodoEspecializado = 'N/A';
    if (ultimo.constructor.name === 'Ingreso') {
        metodoEspecializado = ultimo.esFijo();
    } else if (ultimo.constructor.name === 'Egreso') {
        metodoEspecializado = ultimo.esEsencial();
    }
    
    container.innerHTML = '<div class="movimiento"><div><strong>Último movimiento:</strong><br><strong>instanceof Movimiento:</strong> ' + (ultimo instanceof Movimiento) + '<br><strong>instanceof ' + ultimo.constructor.name + ':</strong> ' + (ultimo instanceof ultimo.constructor) + '<br><strong>Constructor:</strong> ' + ultimo.constructor.name + '<br><strong>Método especializado:</strong> ' + metodoEspecializado + '</div></div>';
}

// HU2: Establecer meta
function establecerMeta() {
    const meta = parseFloat(document.getElementById('metaAhorro').value);
    if (meta > 0) {
        presupuesto.meta = meta;
        console.log('Meta establecida: ' + meta);
        verificarAlertas();
    }
}

// Verificacion de alertas usando if/else
function verificarAlertas() {
    const container = document.getElementById('alertas');
    container.innerHTML = '';
    
    // Alerta de gastos altos
    const resumen = presupuesto.obtenerResumen();
    if (resumen.totalIngresos > 0) {
        const porcentaje = (resumen.totalGastos / resumen.totalIngresos) * 100;
        if (porcentaje > 80) {
            const div = document.createElement('div');
            div.className = 'alert alert-danger';
            div.innerHTML = '⚠️ Alerta: Tus gastos superan el 80% de tus ingresos';
            container.appendChild(div);
        }
    }
    
    // Alerta de meta
    const estadoMeta = presupuesto.verificarMeta();
    if (estadoMeta) {
        const div = document.createElement('div');
        if (estadoMeta.cumplida) {
            div.className = 'alert alert-success';
            div.innerHTML = '🎯 ¡Meta cumplida! Ahorro: $' + estadoMeta.actual.toFixed(2);
        } else {
            div.className = 'alert alert-danger';
            div.innerHTML = '🎯 Meta: $' + estadoMeta.meta.toFixed(2) + ' | Actual: $' + estadoMeta.actual.toFixed(2);
        }
        container.appendChild(div);
    }
}

function mostrarTab(tab) {
    document.getElementById('tab-movimientos').classList.add('hidden');
    document.getElementById('tab-categorias').classList.add('hidden');
    document.getElementById('tab-prototipos').classList.add('hidden');
    
    const botones = document.getElementsByClassName('tab');
    for (let i = 0; i < botones.length; i++) {
        botones[i].classList.remove('active');
    }
    
    document.getElementById('tab-' + tab).classList.remove('hidden');
    event.target.classList.add('active');
}

function limpiarFormulario() {
    document.getElementById('nombreMovimiento').value = '';
    document.getElementById('valorMovimiento').value = '';
    document.getElementById('campoFuente').classList.add('hidden');
    document.getElementById('campoCategoria').classList.remove('hidden');
}

window.addEventListener('load', function() {
    presupuesto.agregarMovimiento(new Ingreso('Salario', 0, 'salario'));
    presupuesto.agregarMovimiento(new Egreso('Alquiler', 0, 'vivienda'));
    presupuesto.agregarMovimiento(new Egreso('Comida', 0, 'comida'));
    presupuesto.meta = 1000;
    
    document.getElementById('campoCategoria').classList.remove('hidden');
    
    actualizarUI();
});