import React from 'react';
import { useParams } from 'react-router-dom';
import { Result, Button } from 'antd';
import { Link } from 'react-router-dom';

/**
 * CourtDetailPage - Placeholder (Người 2 sẽ implement)
 */
const CourtDetailPage = () => {
  const { id } = useParams();

  return (
    <div style={{ paddingTop: 120, minHeight: '80vh' }}>
      <Result
        status="info"
        title={`Chi tiết Sân Tennis #${id}`}
        subTitle="Trang này sẽ được Người 2 (Court Management) implement chi tiết"
        extra={[
          <Link to="/courts" key="back">
            <Button type="primary">Quay lại danh sách</Button>
          </Link>
        ]}
      />
    </div>
  );
};

export default CourtDetailPage;

