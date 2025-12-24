import React from 'react';

const SettingsMenu = ({ settings, onUpdateSettings, onClose }) => {
    // Helper to render a slider section
    const renderSlider = (label, value, min, max, step, onChange, formatValue, leftLabel, rightLabel) => (
        <div style={styles.sliderContainer}>
            <div style={styles.headerRow}>
                <span style={styles.label}>{label}</span>
                <span style={styles.value}>{formatValue(value)}</span>
            </div>
            <input 
                type="range" 
                min={min} max={max} step={step}
                value={value}
                onChange={(e) => onChange(parseFloat(e.target.value))}
                style={styles.slider}
            />
            <div style={styles.labelsRow}>
                <span style={styles.subLabel}>{leftLabel}</span>
                <span style={styles.subLabel}>{rightLabel}</span>
            </div>
        </div>
    );

    return (
        <div style={styles.overlay}>
            <div style={styles.container}>
                <h1 style={styles.title}>GAME SETTINGS</h1>
                
                <div style={styles.section}>
                    <h3 style={styles.sectionTitle}>FLIGHT CONTROLS</h3>
                    {renderSlider(
                        "Plane Sensitivity",
                        settings.planeSpeed,
                        0.0004, 0.0020, 0.0001,
                        (val) => onUpdateSettings({ planeSpeed: val }),
                        (val) => `${(val * 10000).toFixed(0)}`,
                        "Slow", "Fast"
                    )}
                    
                    {renderSlider(
                        "Flight Speed",
                        settings.scrollSpeed || 0.1,
                        0.05, 0.3, 0.01,
                        (val) => onUpdateSettings({ scrollSpeed: val }),
                        (val) => `${(val * 1000).toFixed(0)}`,
                        "Slow", "Fast"
                    )}
                </div>

                <div style={styles.section}>
                    <h3 style={styles.sectionTitle}>DIFFICULTY</h3>
                    {renderSlider(
                        "Obstacle Frequency",
                        settings.spawnRate,
                        200, 2000, 100,
                        (val) => onUpdateSettings({ spawnRate: val }),
                        (val) => `${val}ms`,
                        "More Obstacles (Hard)", "Fewer Obstacles (Easy)"
                    )}
                    
                    {renderSlider(
                        "Game Duration",
                        settings.gameDuration,
                        30, 300, 10,
                        (val) => onUpdateSettings({ gameDuration: val }),
                        (val) => `${val}s`,
                        "Short", "Long"
                    )}
                </div>

                <div style={styles.section}>
                    <h3 style={styles.sectionTitle}>RIGHT PANEL TASKS</h3>
                    {renderSlider(
                        "Task Update Speed",
                        settings.taskChangeSpeed,
                        500, 5000, 100,
                        (val) => onUpdateSettings({ taskChangeSpeed: val }),
                        (val) => `${(val/1000).toFixed(1)}s`,
                        "Fast Updates", "Slow Updates"
                    )}
                </div>

                <button onClick={onClose} style={styles.closeButton}>
                    SAVE & BACK
                </button>
            </div>
        </div>
    );
};

const styles = {
    overlay: {
        position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
        backgroundColor: 'rgba(0, 0, 0, 0.9)', zIndex: 2000, // High z-index to cover everything
        display: 'flex', justifyContent: 'center', alignItems: 'center',
        color: 'white', fontFamily: 'Arial, sans-serif'
    },
    container: {
        width: '800px', maxWidth: '90%', maxHeight: '90vh', overflowY: 'auto',
        backgroundColor: '#2c3e50', borderRadius: '15px', padding: '40px',
        boxShadow: '0 10px 30px rgba(0,0,0,0.5)', display: 'flex', flexDirection: 'column', gap: '30px'
    },
    title: {
        textAlign: 'center', margin: '0 0 20px 0', fontSize: '36px', borderBottom: '2px solid #ecf0f1', paddingBottom: '15px'
    },
    section: {
        backgroundColor: 'rgba(255,255,255,0.05)', padding: '20px', borderRadius: '10px'
    },
    sectionTitle: {
        margin: '0 0 15px 0', color: '#f1c40f', fontSize: '20px', textTransform: 'uppercase', letterSpacing: '1px'
    },
    sliderContainer: {
        marginBottom: '15px'
    },
    headerRow: {
        display: 'flex', justifyContent: 'space-between', marginBottom: '5px'
    },
    label: {
        fontSize: '18px', fontWeight: 'bold'
    },
    value: {
        fontSize: '18px', color: '#3498db'
    },
    slider: {
        width: '100%', cursor: 'pointer', height: '10px', borderRadius: '5px'
    },
    labelsRow: {
        display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: '#bdc3c7', marginTop: '5px'
    },
    subLabel: {
        fontStyle: 'italic'
    },
    closeButton: {
        padding: '20px', fontSize: '24px', fontWeight: 'bold',
        backgroundColor: '#27ae60', color: 'white', border: 'none', borderRadius: '10px',
        cursor: 'pointer', marginTop: '10px', transition: 'background 0.2s'
    }
};

export default SettingsMenu;
