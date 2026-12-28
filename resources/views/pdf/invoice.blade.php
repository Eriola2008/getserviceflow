<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Invoice {{ $invoice->invoice_number }}</title>
    <style>
        body { font-family: Helvetica, Arial, sans-serif; font-size: 12px; color: #1a1a1a; }
        .header { display: flex; justify-content: space-between; margin-bottom: 24px; }
        h1 { font-size: 20px; margin: 0 0 4px; }
        .muted { color: #666; }
        table { width: 100%; border-collapse: collapse; margin-top: 16px; }
        th, td { text-align: left; padding: 6px 8px; border-bottom: 1px solid #e5e5e5; }
        th { background: #f5f5f5; font-size: 11px; text-transform: uppercase; }
        .text-right { text-align: right; }
        .totals { margin-top: 12px; width: 260px; margin-left: auto; }
        .totals td { border-bottom: none; padding: 3px 8px; }
        .totals .grand { font-weight: bold; font-size: 14px; border-top: 2px solid #1a1a1a; }
        .status { display: inline-block; padding: 4px 10px; border-radius: 4px; font-weight: bold; margin-top: 8px; }
        .status-paid { background: #dcfce7; color: #166534; }
        .status-unpaid { background: #fef3c7; color: #92400e; }
        .payment-box { margin-top: 24px; padding: 12px; border: 1px solid #e5e5e5; border-radius: 6px; }
        .payment-box h3 { margin: 0 0 6px; font-size: 12px; }
    </style>
</head>
<body>
    <div class="header">
        <div>
            <h1>{{ $organization->name }}</h1>
            @if($organization->address)
                <div class="muted">{{ $organization->address }}</div>
            @endif
            @if($organization->email)
                <div class="muted">{{ $organization->email }}</div>
            @endif
        </div>
        <div style="text-align: right;">
            <h1>Invoice {{ $invoice->invoice_number }}</h1>
            <div class="muted">Issued: {{ $invoice->issue_date?->format('M j, Y') ?? '—' }}</div>
            <div class="muted">Due: {{ $invoice->due_date?->format('M j, Y') ?? '—' }}</div>
            <div class="status {{ $invoice->status->value === 'paid' ? 'status-paid' : 'status-unpaid' }}">
                {{ $invoice->status->label() }}
            </div>
        </div>
    </div>

    <div>
        <strong>Billed to:</strong><br>
        {{ $invoice->customer->name }}<br>
        @if($invoice->customer->address){{ $invoice->customer->address }}<br>@endif
        @if($invoice->customer->email){{ $invoice->customer->email }}@endif
    </div>

    <table>
        <thead>
            <tr>
                <th>Description</th>
                <th class="text-right">Qty</th>
                <th class="text-right">Unit price</th>
                <th class="text-right">Tax</th>
                <th class="text-right">Line total</th>
            </tr>
        </thead>
        <tbody>
            @foreach($invoice->items as $item)
                <tr>
                    <td>{{ $item->description }}</td>
                    <td class="text-right">{{ rtrim(rtrim($item->quantity, '0'), '.') ?: $item->quantity }}</td>
                    <td class="text-right">{{ \App\Support\MoneyFormatter::format($item->unit_price, $invoice->currency) }}</td>
                    <td class="text-right">{{ (float) $item->tax_rate }}%</td>
                    <td class="text-right">{{ \App\Support\MoneyFormatter::format($item->line_total, $invoice->currency) }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>

    <table class="totals">
        <tr>
            <td>Subtotal</td>
            <td class="text-right">{{ \App\Support\MoneyFormatter::format($invoice->subtotal, $invoice->currency) }}</td>
        </tr>
        <tr>
            <td>Tax</td>
            <td class="text-right">{{ \App\Support\MoneyFormatter::format($invoice->tax_amount, $invoice->currency) }}</td>
        </tr>
        <tr class="grand">
            <td>Total due</td>
            <td class="text-right">{{ \App\Support\MoneyFormatter::format($invoice->total_amount, $invoice->currency) }}</td>
        </tr>
    </table>

    @if($invoice->status->value === 'paid' && $payment)
        <div class="payment-box">
            <h3>Payment received</h3>
            <div>Method: <strong>{{ \App\Enums\PaymentMethod::from($payment->payment_method)->label() }}</strong></div>
            @if($payment->payment_reference)
                <div>Reference: <strong>{{ $payment->payment_reference }}</strong></div>
            @endif
            <div>Paid on: <strong>{{ $payment->paid_at?->format('M j, Y') }}</strong></div>
        </div>
    @endif

    @if($invoice->status->value !== 'paid' && $invoice->status->value !== 'cancelled')
        <div class="payment-box">
            <h3>How to pay</h3>
            @foreach($paymentDetails['methods'] as $method)
                <div>
                    @if($method['type'] === 'mobile_money')
                        Mobile Money{{ $method['label'] ? " ({$method['label']})" : '' }}: <strong>{{ $method['accountNumber'] }}</strong>
                    @elseif($method['type'] === 'bank_transfer')
                        Bank transfer: <strong>{{ $method['accountNumber'] }}</strong>{{ $method['accountName'] ? " — {$method['accountName']}" : '' }}
                    @elseif($method['type'] === 'paypal')
                        PayPal: <strong>{{ $method['linkOrEmail'] }}</strong>
                    @endif
                </div>
            @endforeach
            @if($paymentDetails['cashAccepted'])
                <div>Cash accepted</div>
            @endif
            @if($paymentDetails['instructions'])
                <div style="margin-top: 6px;">{{ $paymentDetails['instructions'] }}</div>
            @endif
            @if(!$paymentDetails['hasActiveMethod'])
                <div>Please contact {{ $organization->name }} directly to arrange payment.</div>
            @endif
        </div>
    @endif

    @if($invoice->notes)
        <div style="margin-top: 20px;">
            <strong>Notes</strong>
            <div class="muted">{{ $invoice->notes }}</div>
        </div>
    @endif
</body>
</html>
