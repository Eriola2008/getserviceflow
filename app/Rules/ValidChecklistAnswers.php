<?php

namespace App\Rules;

use App\Models\ChecklistItem;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

/**
 * 06_BUSINESS_LOGIC.md §7.10, décision A (2026-12-15) : `checklist_answers` est un tableau
 * d'objets `{checklist_item_id: int, checked: bool, comment?: string|null}`, exhaustif par
 * rapport aux éléments de la checklist choisie — aucune réponse manquante, aucune en trop, aucun
 * doublon, aucune clé étrangère à la checklist, aucune valeur non strictement booléenne.
 *
 * Si aucune checklist n'est choisie (`$checklistId === null`), le tableau doit être vide — on ne
 * répond jamais à des éléments sans checklist associée.
 *
 * `ChecklistItem::where('checklist_id', ...)` est déjà filtré par `OrganizationScope`
 * (`BelongsToOrganization`) : un `checklist_id` d'une autre organisation ne retourne jamais
 * d'éléments, ce qui échoue naturellement via le message « aucun élément ».
 */
class ValidChecklistAnswers implements ValidationRule
{
    public function __construct(private readonly ?int $checklistId) {}

    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! is_array($value)) {
            $fail('Checklist answers must be an array.');

            return;
        }

        if ($this->checklistId === null) {
            if ($value !== []) {
                $fail('No checklist is selected: no answers should be provided.');
            }

            return;
        }

        $itemIds = ChecklistItem::query()->where('checklist_id', $this->checklistId)->pluck('id')->all();

        if ($itemIds === []) {
            $fail('The selected checklist has no items, or does not belong to your organization.');

            return;
        }

        $seenItemIds = [];

        foreach ($value as $answer) {
            if (! is_array($answer) || array_diff(array_keys($answer), ['checklist_item_id', 'checked', 'comment']) !== []) {
                $fail('Each answer must contain exactly: checklist_item_id, checked, comment (optional).');

                return;
            }

            if (! isset($answer['checklist_item_id']) || ! is_int($answer['checklist_item_id'])) {
                $fail('Each answer must reference an integer item id.');

                return;
            }

            if (! in_array($answer['checklist_item_id'], $itemIds, true)) {
                $fail('An answer references an item that does not belong to the selected checklist.');

                return;
            }

            if (in_array($answer['checklist_item_id'], $seenItemIds, true)) {
                $fail('A duplicate answer was provided for the same item.');

                return;
            }

            $seenItemIds[] = $answer['checklist_item_id'];

            if (! array_key_exists('checked', $answer) || ! is_bool($answer['checked'])) {
                $fail('Each item\'s answer must be strictly a boolean.');

                return;
            }

            if (array_key_exists('comment', $answer) && $answer['comment'] !== null && ! is_string($answer['comment'])) {
                $fail('The comment, if provided, must be a string.');

                return;
            }
        }

        if (count($seenItemIds) !== count($itemIds)) {
            $fail('All answers must be provided: at least one checklist item is missing.');
        }
    }
}
