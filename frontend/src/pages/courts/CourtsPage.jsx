import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Row, Col, Card, Input, Select, Slider, Button, Tag, Empty, Spin } from 'antd';
import { SearchOutlined, EnvironmentOutlined, FilterOutlined, StarFilled } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import useFetch from '../../hooks/useFetch';
import { useApp } from '../../context/AppContext';
import courtAPI from '../../services/courtAPI';
import reviewAPI from '../../services/reviewAPI';
import { ROUTES, SURFACE_TYPE_LABELS } from '../../utils/constants';
import './CourtsPage.css';

const DEFAULT_PRICE_RANGE = [50, 500];

/**
 * CourtsPage Component - Danh sách sân tennis.
 */
const CourtsPage = () => {
  const { isAuthenticated } = useApp();
  const [searchText, setSearchText] = useState('');
  const [surfaceType, setSurfaceType] = useState(null);
  const [priceRange, setPriceRange] = useState(DEFAULT_PRICE_RANGE);
  const [recommendedCourts, setRecommendedCourts] = useState([]);
  const [loadingRecommendations, setLoadingRecommendations] = useState(false);
  const debounceTimer = useRef(null);

  const { data: courts, loading, error, refetch } = useFetch('/courts', {}, true);

  const doFilter = useCallback((overrideSearch) => {
    const params = {};
    const search = overrideSearch !== undefined ? overrideSearch : searchText;
    const isDefaultPriceRange =
      priceRange[0] === DEFAULT_PRICE_RANGE[0] &&
      priceRange[1] === DEFAULT_PRICE_RANGE[1];

    if (search) params.search = search;
    if (surfaceType) params.surfaceType = surfaceType;

    // Do not apply price filter until user changes the default range.
    if (!isDefaultPriceRange) {
      params.minPrice = priceRange[0] * 1000;
      params.maxPrice = priceRange[1] * 1000;
    }

    refetch(params);
  }, [searchText, surfaceType, priceRange, refetch]);

  useEffect(() => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      doFilter(searchText);
    }, 400);

    return () => clearTimeout(debounceTimer.current);
  }, [searchText, doFilter]);

  useEffect(() => {
    doFilter();
  }, [surfaceType, doFilter]);

  useEffect(() => {
    if (!isAuthenticated) {
      setRecommendedCourts([]);
      setLoadingRecommendations(false);
      return;
    }

    const fetchRecommendations = async () => {
      setLoadingRecommendations(true);
      try {
        const res = await courtAPI.getRecommendations();

        const recommendationData = Array.isArray(res)
          ? res
          : Array.isArray(res?.result)
            ? res.result
            : Array.isArray(res?.data)
              ? res.data
              : [];

        setRecommendedCourts(recommendationData);
      } catch (err) {
        console.error('Failed to fetch recommendations', err);
        setRecommendedCourts([]);
      } finally {
        setLoadingRecommendations(false);
      }
    };

    fetchRecommendations();
  }, [isAuthenticated]);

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

  const getImageUrl = (url) => {
    if (!url) return null;
    if (url.startsWith('http')) return url;
    return url.startsWith('/') ? url : `/${url}`;
  };

  const renderCourtCard = (court, index, motionDelay = 0) => (
    <Col xs={24} sm={12} lg={6} key={`${court.id}-${index}`}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: motionDelay }}
      >
        <Link to={`/courts/${court.id}`}>
          <Card className="court-card" hoverable>
            <div className="court-image">
              <img
                src={court.images?.length > 0
                  ? (getImageUrl(court.images[0].url) || 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=800')
                  : (court.image || court.imageUrl || 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=800')}
                alt={court.name}
              />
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
  );

  return (
    <div className="courts-page">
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
              {displayCourts.map((court, index) =>
                renderCourtCard(court, index, index * 0.1)
              )}
            </Row>
          )}
        </div>
      </section>

      <section className="recommended-courts section">
        <div className="container">
          <div className="recommended-header">
            <h2 className="recommended-title">Gợi ý sân dành cho tôi</h2>
            <p className="recommended-subtitle">
              Những sân phù hợp dựa trên lịch sử và sở thích của bạn
            </p>
          </div>

          {!isAuthenticated ? (
            <Empty
              description="Vui lòng đăng nhập để xem gợi ý sân cá nhân hóa"
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            >
              <Link to={ROUTES.LOGIN}>
                <Button type="primary">Đăng nhập</Button>
              </Link>
            </Empty>
          ) : loadingRecommendations ? (
            <div className="loading-container">
              <Spin size="large" />
            </div>
          ) : recommendedCourts.length > 0 ? (
            <Row gutter={[24, 24]}>
              {recommendedCourts.slice(0, 4).map((court, index) =>
                renderCourtCard(court, index, index * 0.08)
              )}
            </Row>
          ) : (
            <Empty description="Chưa có gợi ý phù hợp cho bạn" />
          )}
        </div>
      </section>

    </div>
  );
};

export default CourtsPage;