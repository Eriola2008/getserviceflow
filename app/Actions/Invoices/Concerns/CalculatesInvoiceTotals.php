<?php

namespace App\Actions\Invoices\Concerns;

/**
 * `line_total` = `quantity * unit_price` (hors taxe). `subtotal` = somme des `line_total`.
 * `tax_amount` = somme de `line_total * tax_rate / 100`, ligne par ligne (taux potentiellement
 * différent d'une ligne à l'autre). Jamais calculé côté client — toujours recalculé ici depuis
 * les lignes validées.
 */
trait CalculatesInvoiceTotals
{
    /**
     * @param  array<int, array{quantity: float|string, unit_price: float|string, tax_rate: float|string}>  $items
     * @return array{subtotal: string, tax_amount: string, total_amount: string, lines: array<int, array{line_total: string}>}
     */
    private function calculateTotals(array $items): array
    {
        $subtotal = '0.00';
        $taxAmount = '0.00';
        $lines = [];

        foreach ($items as $item) {
            $lineTotal = bcmul((string) $item['quantity'], (string) $item['unit_price'], 2);
            $lineTax = bcdiv(bcmul($lineTotal, (string) $item['tax_rate'], 4), '100', 2);

            $subtotal = bcadd($subtotal, $lineTotal, 2);
            $taxAmount = bcadd($taxAmount, $lineTax, 2);
            $lines[] = ['line_total' => $lineTotal];
        }

        return [
            'subtotal' => $subtotal,
            'tax_amount' => $taxAmount,
            'total_amount' => bcadd($subtotal, $taxAmount, 2),
            'lines' => $lines,
        ];
    }
}
