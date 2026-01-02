export function TopBar() {
    return (
        <header className="h-14 border-b border-white/5 bg-surface/80 backdrop-blur-lg flex items-center justify-between px-4 sticky top-0 z-50">
            <img src="/icons/mind_driver_logo.svg" alt="Mind Driver" className="h-16 w-auto object-contain" />
            <div className="w-8 h-8 rounded-full bg-surface2 border border-white/5 flex items-center justify-center">
                <span className="text-[10px] font-bold text-accent">MD</span>
            </div>
        </header>
    );
}
