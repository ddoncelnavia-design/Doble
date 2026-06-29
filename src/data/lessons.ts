import { Lesson } from '../types';

export const INITIAL_LESSONS: Lesson[] = [
  {
    id: 'lesson_1',
    emoji: '📊',
    title: 'La Regla de Oro 50/30/20',
    shortDesc: 'Aprende a dividir tus ingresos de forma simple y eficiente.',
    content: `Esta regla es el estándar de oro de las finanzas personales en todo el mundo. Te ayuda a presupuestar sin complicarte con decenas de categorías. 

Consiste en dividir tus ingresos mensuales netos en tres grandes categorías:

• **50% para Necesidades**: Gastos obligatorios que requieres para vivir. Esto incluye tu arriendo o hipoteca, servicios públicos, comida/mercado, transporte y los pagos mínimos de tus deudas.
• **30% para Deseos**: Gastos personales, estilo de vida y entretenimiento. Esto incluye comidas fuera de casa, café, salidas con amigos, suscripciones de streaming, ropa o viajes.
• **20% para Ahorro e Inversión**: Este dinero se destina a construir tu futuro. Úsalo para crear tu fondo de emergencias (3 a 6 meses de gastos), invertir o abonar capital adicional a tus deudas para pagarlas más rápido.

Usa el simulador interactivo abajo para arrastrar tus ingresos y ver de inmediato tu distribución mensual ideal.`,
    read: false,
    sliderLabel: 'Ingreso Mensual Neto',
    sliderMin: 1000000,
    sliderMax: 10000000,
    sliderUnit: 'COP',
    sliderDefault: 2500000,
    sliderCalculation: (val: number) => {
      const necesidades = val * 0.5;
      const deseos = val * 0.3;
      const ahorros = val * 0.2;
      return [
        { label: '🏠 Necesidades (50%)', value: `$ ${necesidades.toLocaleString('es-CO')}` },
        { label: '🍕 Deseos (30%)', value: `$ ${deseos.toLocaleString('es-CO')}` },
        { label: '🎯 Ahorro / Inversión (20%)', value: `$ ${ahorros.toLocaleString('es-CO')}` },
      ];
    }
  },
  {
    id: 'lesson_2',
    emoji: '🌱',
    title: 'Interés Compuesto: Tu Súper Poder',
    shortDesc: 'Cómo hacer que tu dinero trabaje por ti a lo largo del tiempo.',
    content: `Albert Einstein llamó al interés compuesto la "octava maravilla del mundo". Quien lo entiende, lo gana; quien no, lo paga.

El interés compuesto ocurre cuando ganas intereses sobre tu capital inicial, y luego, en el siguiente período, ganas intereses sobre ese interés acumulado. Esto crea un efecto multiplicador de "bola de nieve" que crece de manera exponencial con el tiempo.

Para que funcione, necesitas tres ingredientes clave:
1. **Consistencia**: Guardar un monto regular mes a mes.
2. **Tiempo**: Dejar que el dinero crezca por años sin tocarlo.
3. **Rendimiento**: Buscar cuentas de ahorro de alta rentabilidad (como las cuentas de ahorro modernas en Colombia que ofrecen hasta el 10% - 13% E.A.) o fondos de inversión.

Mueve el deslizador abajo para configurar un aporte mensual regular y ver cuánto acumularías en 10 años asumiendo un rendimiento anual del 11%.`,
    read: false,
    sliderLabel: 'Ahorro Mensual Regular',
    sliderMin: 50000,
    sliderMax: 1500000,
    sliderUnit: 'COP',
    sliderDefault: 200000,
    sliderCalculation: (val: number) => {
      const rate = 0.11; // 11% E.A.
      const months = 120; // 10 years
      const monthlyRate = rate / 12;
      
      const totalInvested = val * months;
      // Formula for Future Value of an Ordinary Annuity: PMT * [((1 + r)^n - 1) / r]
      const futureValue = val * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate);
      const interestEarned = futureValue - totalInvested;

      return [
        { label: '💵 Tu inversión en 10 años', value: `$ ${totalInvested.toLocaleString('es-CO')}` },
        { label: '📈 Intereses acumulados', value: `$ ${Math.round(interestEarned).toLocaleString('es-CO')}` },
        { label: '💰 Capital Total Estimado', value: `$ ${Math.round(futureValue).toLocaleString('es-CO')}` },
      ];
    }
  },
  {
    id: 'lesson_3',
    emoji: '❄️',
    title: 'El Método Bola de Nieve de Deudas',
    shortDesc: 'El secreto psicológico para eliminar tus deudas rápido.',
    content: `Salir de deudas puede ser abrumador. Muchos expertos recomiendan el método "Bola de Nieve" debido a su gran impacto psicológico y motivacional.

El método funciona así:
1. **Haz una lista**: Escribe todas tus deudas ordenadas de la menor a la mayor en saldo total (sin importar la tasa de interés).
2. **Paga los mínimos**: Configura el pago mínimo obligatorio para todas tus deudas.
3. **Ataca la más pequeña**: Pon cada peso extra que te quede en el mes hacia la deuda más pequeña de la lista.
4. **Efecto multiplicador**: Cuando pagues esa primera deuda pequeña, ¡felicítate! Ahora, toma TODO el dinero que usabas para pagar esa deuda (su pago mínimo + tu extra) y aplícalo a la siguiente deuda más pequeña.

Ver que las deudas desaparecen una por una te da el impulso emocional necesario para no rendirte.

Usa el simulador abajo para ver cuántos meses tardarías en pagar una deuda típica de tarjeta de crédito de $3.000.000 COP si añades un dinero extra mensual sobre el pago mínimo de $150.000 COP.`,
    read: false,
    sliderLabel: 'Aporte Extra Mensual',
    sliderMin: 20000,
    sliderMax: 800000,
    sliderUnit: 'COP',
    sliderDefault: 100000,
    sliderCalculation: (val: number) => {
      const debtAmount = 3000000;
      const basePayment = 150000;
      const totalMonthlyPayment = basePayment + val;
      
      // Calculate payoff time in months (assuming basic interest of 2% monthly on balance)
      // For simplicity and clear visual understanding, we will do a simple amortized payoff countdown
      let remainingDebt = debtAmount;
      let months = 0;
      const monthlyInterestRate = 0.02; // 2% monthly
      
      while (remainingDebt > 0 && months < 120) {
        remainingDebt = remainingDebt * (1 + monthlyInterestRate) - totalMonthlyPayment;
        months++;
      }
      
      // Compare with base scenario (only minimum of 150k payment)
      let baseMonths = 0;
      let baseDebt = debtAmount;
      while (baseDebt > 0 && baseMonths < 120) {
        baseDebt = baseDebt * (1 + monthlyInterestRate) - basePayment;
        baseMonths++;
      }

      const monthsSaved = Math.max(0, baseMonths - months);

      return [
        { label: '💳 Pago Mensual Total', value: `$ ${totalMonthlyPayment.toLocaleString('es-CO')}/mes` },
        { label: '🗓️ Tiempo de pago estimado', value: months >= 120 ? 'Más de 10 años' : `${months} meses` },
        { label: '🚀 Meses ahorrados', value: months >= 120 ? 'N/A' : `${monthsSaved} meses antes!` },
      ];
    }
  }
];
