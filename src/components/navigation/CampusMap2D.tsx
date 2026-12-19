import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigation } from '../../context/NavigationContext';
import { BUILDINGS, MAP_NODES } from '../../data/mockData';
import { QrCode, MapPin, Maximize2, ArrowLeftRight, AlertTriangle, Navigation, X, Compass } from 'lucide-react';
import { PageHeading, SearchInput, StatusBadge } from '../common/UIPrimitives';

const MAP_PLACES: Record<string, string> = {
    'b-gate': 'MGT',
    'b-temple': 'TMP',
    'b-rj': 'RJB',
    'b-new': 'NWB',
    'b-sn': 'SNB',
    'b-sv': 'SVB',
    'b-lk': 'LKB',
    'b-ss': 'SSB',
    'b-pv': 'PVB',
    'b-vr': 'VRB',
    'b-h-gents': 'BH1',
    'b-h-ladies': 'GH4',
    'b-mess-boys': 'MES',
    'b-mess-girls': 'MES',
    'b-sports': 'PLG',
    'b-parking': 'PRK',
    'b-stp': 'STP',
};

const CATEGORIES = [
    { key: 'all', label: 'All Places' },
    { key: 'academic', label: 'Academic' },
    { key: 'labs', label: 'Labs' },
    { key: 'administrative', label: 'Admin' },
    { key: 'facility', label: 'Facilities' },
    { key: 'hostel', label: 'Hostels' },
    { key: 'services', label: 'Services' },
    { key: 'emergency', label: 'Emergency' },
] as const;

export const CampusMap2D: React.FC = () => {
    const {
        selectedBuilding,
        startNodeId,
        setStartLocation,
        targetNodeId,
        setTargetDestination,
        setQRModalOpen,
        clearRoute,
        activeRoute,
    } = useNavigation();

    const startBuildingId = MAP_NODES.find(n => n.id === startNodeId)?.buildingId || 'b-gate';
    const [searchQuery, setSearchQuery] = useState('');
    const [activeCategory, setActiveCategory] = useState<string>('all');
    const frame = useRef<HTMLIFrameElement>(null);
    const container = useRef<HTMLDivElement>(null);

    const sendDestination = () => {
        frame.current?.contentWindow?.postMessage(
            {
                type: 'campus-destination',
                from: MAP_PLACES[startBuildingId] || null,
                to: targetNodeId ? MAP_PLACES[selectedBuilding.id] || null : null,
            },
            window.location.origin
        );
    };

    useEffect(sendDestination, [selectedBuilding.id, targetNodeId, startBuildingId]);

    useEffect(() => {
        const listener = (event: MessageEvent) => {
            if (
                event.origin !== window.location.origin ||
                event.source !== frame.current?.contentWindow ||
                event.data?.type !== 'campus-map-selection'
            ) {
                return;
            }
            const fromId = Object.keys(MAP_PLACES).find(key => MAP_PLACES[key] === event.data.from);
            if (fromId) setStartLocation(fromId);
            const id = Object.keys(MAP_PLACES).find(key => MAP_PLACES[key] === event.data.to);
            if (event.data.to === null) clearRoute();
            else if (id) setTargetDestination(id);
        };
        window.addEventListener('message', listener);
        return () => window.removeEventListener('message', listener);
    }, [setTargetDestination, clearRoute, setStartLocation]);

    const filteredBuildings = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return BUILDINGS.filter(b => {
            const matchesCat = activeCategory === 'all' || b.category === activeCategory;
            if (!matchesCat) return false;
            if (!q) return true;
            return (
                b.name.toLowerCase().includes(q) ||
                (b.shortName || '').toLowerCase().includes(q) ||
                b.code.toLowerCase().includes(q) ||
                b.description.toLowerCase().includes(q) ||
                b.departments.some(d => d.toLowerCase().includes(q)) ||
                b.facilities.some(f => f.toLowerCase().includes(q))
            );
        });
    }, [searchQuery, activeCategory]);

    return (
        <div className="space-y-5">
            <PageHeading
                icon={Compass}
                title="Find a Place on Campus"
                subtitle="Search buildings, departments, labs, and facilities, or pick start and destination points on the map."
                actions={
                    targetNodeId && activeRoute ? (
                        <StatusBadge variant="mint" className="tabular-nums">
                            {activeRoute.estimatedWalkingMinutes} min walk &middot; ~{activeRoute.totalDistanceMeters}m
                        </StatusBadge>
                    ) : (
                        <StatusBadge variant="blue-soft">{BUILDINGS.length} Locations</StatusBadge>
                    )
                }
            />

            {/* Route Controls Toolbar */}
            <section aria-label="Route planning controls" className="map-toolbar">
                <label className="map-destination-label">
                    Starting Point
                    <select
                        aria-label="Choose starting location"
                        value={startBuildingId}
                        onChange={e => setStartLocation(e.target.value)}
                        className="map-destination-select"
                    >
                        {BUILDINGS.map(b => (
                            <option key={b.id} value={b.id}>
                                {b.shortName || b.name}
                            </option>
                        ))}
                    </select>
                </label>

                <button
                    type="button"
                    className="route-swap"
                    aria-label="Swap start and destination"
                    disabled={!targetNodeId}
                    onClick={() => {
                        const previousStart = startBuildingId;
                        setStartLocation(selectedBuilding.id);
                        setTargetDestination(previousStart);
                    }}
                >
                    <ArrowLeftRight size={19} aria-hidden="true" />
                </button>

                <label className="map-destination-label">
                    Destination
                    <select
                        aria-label="Choose campus destination"
                        value={targetNodeId ? selectedBuilding.id : ''}
                        onChange={e => (e.target.value ? setTargetDestination(e.target.value) : clearRoute())}
                        className="map-destination-select"
                    >
                        <option value="">Choose a destination</option>
                        {BUILDINGS.map(b => (
                            <option key={b.id} value={b.id}>
                                {b.shortName || b.name}
                            </option>
                        ))}
                    </select>
                </label>

                <div className="flex flex-wrap items-center gap-2.5">
                    <button type="button" className="rmk-btn-secondary" onClick={() => setQRModalOpen(true)}>
                        <QrCode size={17} aria-hidden="true" />
                        <span>Send to Phone</span>
                    </button>
                    <button
                        type="button"
                        className="rmk-btn-primary"
                        onClick={() => container.current?.requestFullscreen?.()}
                    >
                        <Maximize2 size={17} aria-hidden="true" />
                        <span>Expand Map</span>
                    </button>
                    {targetNodeId && (
                        <button type="button" className="rmk-btn-secondary" onClick={clearRoute}>
                            <X size={17} aria-hidden="true" />
                            <span>Clear</span>
                        </button>
                    )}
                </div>
            </section>

            {/* Quick Location Search & Category Filter */}
            <section aria-label="Search campus buildings" className="rmk-card p-4 space-y-3">
                <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center">
                    <SearchInput
                        value={searchQuery}
                        onChange={setSearchQuery}
                        placeholder="Search building, department (e.g. CSE, Library, IDEA Lab, Hostel)..."
                        ariaLabel="Search campus locations"
                        className="flex-1"
                    />
                    <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter locations by category">
                        {CATEGORIES.map(cat => {
                            const active = activeCategory === cat.key;
                            return (
                                <button
                                    key={cat.key}
                                    type="button"
                                    aria-pressed={active}
                                    onClick={() => setActiveCategory(cat.key)}
                                    className={`min-h-[42px] px-3.5 rounded-[10px] text-[13px] font-semibold border transition-colors ${
                                        active
                                            ? 'bg-[var(--brand-forest)] border-[var(--brand-forest)] text-white'
                                            : 'bg-[var(--bg-canvas)] border-[var(--border-sage)] text-[var(--text-primary)] hover:bg-[var(--brand-mint)]'
                                    }`}
                                >
                                    {cat.label}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {(searchQuery || activeCategory !== 'all') && (
                    filteredBuildings.length === 0 ? (
                        <p className="text-[14px] text-[var(--text-secondary)] m-0 py-2">
                            No campus locations match your search. Try clearing filters.
                        </p>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-1">
                            {filteredBuildings.slice(0, 9).map(b => {
                                const isSelected = targetNodeId && selectedBuilding.id === b.id;
                                return (
                                    <button
                                        key={b.id}
                                        type="button"
                                        onClick={() => setTargetDestination(b.id)}
                                        className={`text-left p-3 rounded-[12px] border flex items-start gap-3 transition-all ${
                                            isSelected
                                                ? 'bg-[var(--brand-mint)] border-[var(--brand-forest)]'
                                                : 'bg-[var(--bg-canvas)] border-[var(--border-sage)] hover:border-[var(--brand-accent)] hover:bg-[var(--brand-mint)]'
                                        }`}
                                    >
                                        <span className="rmk-badge rmk-badge-gold text-[11px] px-2 py-1 shrink-0 mt-0.5">
                                            {b.code}
                                        </span>
                                        <div className="min-w-0 flex-1">
                                            <strong className="block text-[14px] font-bold text-[var(--text-primary)] truncate">
                                                {b.shortName || b.name}
                                            </strong>
                                            <span className="block text-[12px] text-[var(--text-secondary)] truncate">
                                                {b.landmarkTag || b.category}
                                            </span>
                                        </div>
                                        <Navigation className="w-4 h-4 text-[var(--brand-accent)] shrink-0 mt-1" aria-hidden="true" />
                                    </button>
                                );
                            })}
                        </div>
                    )
                )}
            </section>

            {/* Route Notices */}
            {!MAP_PLACES[startBuildingId] && (
                <p role="status" className="map-error m-0">
                    <AlertTriangle size={18} className="shrink-0" aria-hidden="true" />
                    <span>This starting location is not plotted on the illustrated map. Choose a plotted building for visual directions, or ask campus staff for assistance.</span>
                </p>
            )}

            {targetNodeId && !activeRoute && (
                <p role="status" className="map-error m-0">
                    <AlertTriangle size={18} className="shrink-0" aria-hidden="true" />
                    <span>No route is available with your current settings. Choose another starting point or destination, or ask campus staff for directions.</span>
                </p>
            )}

            {targetNodeId && !MAP_PLACES[selectedBuilding.id] && (
                <section className="map-location-summary">
                    <MapPin size={22} className="text-[var(--brand-forest)] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                        <h2 className="text-[18px] font-bold text-[var(--brand-forest)] m-0 mb-1">
                            {selectedBuilding.name}
                        </h2>
                        <p className="text-[15px] text-[var(--text-primary)] leading-relaxed m-0 mb-1.5">
                            {selectedBuilding.description}
                        </p>
                        <small className="text-[13px] text-[var(--text-secondary)]">
                            This destination is not plotted on the illustrated map. Ask at the Main Gate desk for walking guidance.
                        </small>
                    </div>
                </section>
            )}

            {/* Embedded Interactive Campus Map */}
            <div ref={container} className="map-container">
                <button
                    type="button"
                    className="map-exit-fullscreen"
                    onClick={() => document.exitFullscreen?.()}
                    aria-label="Exit expanded map"
                >
                    <X size={18} aria-hidden="true" />
                    <span>Close expanded map</span>
                </button>
                <iframe
                    ref={frame}
                    src="/rmk_campus_router.html"
                    onLoad={sendDestination}
                    title="RMK Campus Navigation & Wayfinding Router"
                    className="w-full h-[640px] lg:h-[740px] border-0 block bg-[var(--bg-canvas)]"
                />
                <p className="map-footnote">
                    Illustrated campus guide. Walking distances are estimates. Confirm accessible paths with campus staff before travelling.
                </p>
            </div>
        </div>
    );
};
