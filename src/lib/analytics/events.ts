type EventName =
    | 'signup_completed'
    | 'onboarding_completed'
    | 'daily_entry_created'
    | 'daily_entry_duplicated'
    | 'other_expense_created'
    | 'period_changed'
    | 'export_csv_clicked';

export function trackEvent(name: EventName, payload?: Record<string, any>) {
    // Placeholder for future analytics integration
    if (import.meta.env.DEV) {
        console.log(`[Analytics] ${name}`, payload);
    }
}
