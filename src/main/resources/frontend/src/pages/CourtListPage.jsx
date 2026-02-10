import React, { useEffect, useState } from 'react';
import courtService from '../services/courtService';
import CourtCard from '../components/CourtCard';

const CourtListPage = () => {
    const [courts, setCourts] = useState([]);
    const [search, setSearch] = useState('');
    const [selectedSurfaces, setSelectedSurfaces] = useState([]);
    const [priceRange, setPriceRange] = useState({ min: '', max: '' });
    const [loading, setLoading] = useState(true);

    const surfaceOptions = ['Hard', 'Clay', 'Grass', 'Carpet'];

    useEffect(() => {
        fetchCourts();
    }, [search, selectedSurfaces, priceRange]);

    const fetchCourts = async () => {
        try {
            setLoading(true);
            const data = await courtService.getAllCourts(search, selectedSurfaces, priceRange.min, priceRange.max);
            setCourts(data);
        } catch (error) {
            console.error("Failed to fetch courts", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSurfaceChange = (e) => {
        const { value, checked } = e.target;
        if (checked) {
            setSelectedSurfaces([...selectedSurfaces, value]);
        } else {
            setSelectedSurfaces(selectedSurfaces.filter(type => type !== value));
        }
    };

    const handlePriceChange = (e) => {
        const { name, value } = e.target;
        setPriceRange({ ...priceRange, [name]: value });
    };

    return (
        <div className="court-list-page">
            <div className="filter-sidebar">
                <h3>Filters</h3>
                
                <div className="filter-group">
                    <label>Search Name</label>
                    <input 
                        type="text" 
                        placeholder="Search courts..." 
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="search-input"
                    />
                </div>

                <div className="filter-group">
                    <label>Surface Type</label>
                    {surfaceOptions.map(type => (
                        <div key={type} className="checkbox-item">
                            <input 
                                type="checkbox" 
                                value={type}
                                checked={selectedSurfaces.includes(type)}
                                onChange={handleSurfaceChange}
                            />
                            <span>{type} Court</span>
                        </div>
                    ))}
                </div>

                <div className="filter-group">
                    <label>Price Range (VND)</label>
                    <div className="price-inputs">
                        <input 
                            type="number" 
                            name="min" 
                            placeholder="Min" 
                            value={priceRange.min}
                            onChange={handlePriceChange}
                        />
                        <span>-</span>
                        <input 
                            type="number" 
                            name="max" 
                            placeholder="Max" 
                            value={priceRange.max}
                            onChange={handlePriceChange}
                        />
                    </div>
                </div>
            </div>

            <div className="court-grid-container">
                <h2>Available Courts</h2>
                {loading ? <p>Loading...</p> : (
                    <div className="court-grid">
                        {courts.length > 0 ? (
                            courts.map(court => (
                                <CourtCard key={court.id} court={court} />
                            ))
                        ) : (
                            <p>No courts found matching your criteria.</p>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default CourtListPage;
