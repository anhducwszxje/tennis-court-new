import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Row, Col, Card, Input, Select, Slider, Button, Tag, Empty, Spin } from 'antd';
import { SearchOutlined, EnvironmentOutlined, FilterOutlined, StarFilled } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import useFetch from '../../hooks/useFetch';
import reviewAPI from '../../services/reviewAPI';
import { COURT_TYPE_LABELS, SURFACE_TYPE_LABELS } from '../../utils/constants';
import './CourtsPage.css';

/**
 * CourtsPage Component - Danh sách sân tennis.
 */
const CourtsPage = () => {
  const [searchText, setSearchText] = useState('');
  const [surfaceType, setSurfaceType] = useState(null);
  const [priceRange, setPriceRange] = useState([50, 500]);
  const debounceTimer = useRef(null);

  const { data: courts, loading, error, refetch } = useFetch('/courts', {}, true);

  // Build params and call API
  const doFilter = useCallback((overrideSearch) => {
    const params = {};
    const search = overrideSearch !== undefined ? overrideSearch : searchText;
    if (search) params.search = search;
    if (surfaceType) params.surfaceType = surfaceType;
    params.minPrice = priceRange[0] * 1000;
    params.maxPrice = priceRange[1] * 1000;
    refetch(params);
  }, [searchText, surfaceType, priceRange, refetch]);

  // Auto-search on text input with 400ms debounce
  useEffect(() => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      doFilter(searchText);
    }, 400);
    return () => clearTimeout(debounceTimer.current);
  }, [searchText]);

  // Re-filter when surfaceType changes
  useEffect(() => {
    doFilter();
  }, [surfaceType]);

  // Sample data fallback
  const sampleCourts = [
    {
      id: 1,
      name: 'Sân Tennis A1',
      image: 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=800',
      pricePerHour: 150000,
      rating: 4.8,
      reviewCount: 124,
      address: 'Cầu Giấy, Hà Nội',
      courtType: 'INDOOR',
      surfaceType: 'HARD',
      isActive: true
    },
    {
      id: 2,
      name: 'Sân Tennis B2',
      image: 'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?w=800',
      pricePerHour: 120000,
      rating: 4.6,
      reviewCount: 89,
      address: 'Thanh Xuân, Hà Nội',
      courtType: 'OUTDOOR',
      surfaceType: 'GRASS',
      isActive: true
    },
    {
      id: 3,
      name: 'Sân Tennis Premium',
      image: 'https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?w=800',
      pricePerHour: 200000,
      rating: 4.9,
      reviewCount: 256,
      address: 'Tây Hồ, Hà Nội',
      courtType: 'INDOOR',
      surfaceType: 'HARD',
      isActive: true
    },
    {
      id: 4,
      name: 'Sân Tennis C1',
      image: 'https://images.unsplash.com/photo-1551773188-0801da12ddae?w=800',
      pricePerHour: 180000,
      rating: 4.7,
      reviewCount: 167,
      address: 'Hoàng Mai, Hà Nội',
      courtType: 'OUTDOOR',
      surfaceType: 'CLAY',
      isActive: true
    },
  ];

  const [displayCourts, setDisplayCourts] = useState([]);

  useEffect(() => {
    const list = courts || sampleCourts;
    if (!list || list.length === 0) {
      setDisplayCourts([]);
      return;
    }
    const fetchRatings = async () => {
      const updated = await Promise.all(list.map(async (court) => {
        if (!court.id) return court;
        try {
          const [resAvg, resCount] = await Promise.all([
            reviewAPI.getAverageRatingByCourtId(court.id),
            reviewAPI.countReviewsByCourtId(court.id)
          ]);
          return {
            ...court,
            rating: resAvg?.result > 0 ? Number(resAvg.result).toFixed(1) : 0,
            reviewCount: resCount?.result || 0
          };
        } catch {
          return { ...court, rating: 0, reviewCount: 0 };
        }
      }));
      setDisplayCourts(updated);
    };
    fetchRatings();
  }, [courts]);

  return (
    <div className="courts-page">
      {/* Header */}
      <section className="courts-header">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="page-title">Danh sách <span className="text-primary">Sân Tennis</span></h1>
            <p className="page-subtitle">Tìm và đặt sân tennis phù hợp với bạn</p>
          </motion.div>
        </div>
      </section>

      {/* Filters */}
      <section className="courts-filters">
        <div className="container">
          <Row gutter={[16, 16]} align="middle">
            <Col xs={24} md={10}>
              <Input
                placeholder="Tìm kiếm sân..."
                prefix={<SearchOutlined />}
                size="large"
                className="search-input"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                allowClear
              />
            </Col>
            <Col xs={12} md={5}>
              <Select
                placeholder="Mặt sân"
                size="large"
                style={{ width: '100%' }}
                allowClear
                value={surfaceType}
                onChange={(val) => setSurfaceType(val || null)}
                className="filter-select"
                options={[
                  { value: 'HARD', label: 'Mặt cứng' },
                  { value: 'CLAY', label: 'Đất sét' },
                  { value: 'GRASS', label: 'Cỏ' },
                ]}
              />
            </Col>
            <Col xs={12} md={7}>
              <div className="price-filter">
                <span>Giá: {priceRange[0]}k - {priceRange[1]}k</span>
                <Slider
                  range
                  value={priceRange}
                  onChange={(val) => setPriceRange(val)}
                  min={50}
                  max={500}
                  step={10}
                />
              </div>
            </Col>
            <Col xs={24} md={2}>
              <Button
                icon={<FilterOutlined />}
                size="large"
                block
                onClick={() => doFilter()}
                className="filter-button"
              >
                Lọc
              </Button>
            </Col>
          </Row>
        </div>
      </section>

      {/* Courts List */}
      <section className="courts-list section">
        <div className="container">
          {loading ? (
            <div className="loading-container">
              <Spin size="large" />
            </div>
          ) : displayCourts.length === 0 ? (
            <Empty description="Không tìm thấy sân nào" />
          ) : (
            <Row gutter={[24, 24]}>
              {displayCourts.map((court, index) => (
                <Col xs={24} sm={12} lg={6} key={court.id}>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: index * 0.1 }}
                    style={{ height: '100%' }}
                  >
                    <Link to={`/courts/${court.id}`} style={{ display: 'block', height: '100%' }}>
                      <Card className="court-card" hoverable>
                        <div className="court-image">
                          <img src={court.images?.length > 0 ? `/${court.images[0].url}` : (court.image || court.imageUrl || 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=800')} alt={court.name} />
                          <Tag className="court-type-tag">
                            {SURFACE_TYPE_LABELS[court.surfaceType] || court.surfaceType}
                          </Tag>
                        </div>
                        <div className="court-content">
                          <div className="court-rating">
                            <StarFilled className="star-icon" />
                            <span className="rating-value">{court.rating || 0}</span>
                            <span className="rating-count">({court.reviewCount || 0} đánh giá)</span>
                          </div>
                          <h3 className="court-name">{court.name}</h3>
                          <p className="court-location">
                            <EnvironmentOutlined /> {court.address}
                          </p>
                          <div className="court-footer">
                            <div className="court-price">
                              {(court.pricePerHour || 0).toLocaleString()}đ
                              <span>/giờ</span>
                            </div>
                            <Button type="primary" size="small">Đặt ngay</Button>
                          </div>
                        </div>
                      </Card>
                    </Link>
                  </motion.div>
                </Col>
              ))}
            </Row>
          )}
        </div>
      </section>
    </div>
  );
};

export default CourtsPage;
