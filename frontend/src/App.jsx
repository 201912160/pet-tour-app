import { useState } from "react";
import axios from "axios";
import "./App.css";

const API_BASE = import.meta.env.VITE_API_BASE;

function App() {
  const [region, setRegion] = useState("");
  const [items, setItems] = useState([]);
  const [selectedDetail, setSelectedDetail] = useState(null);
  const [loading, setLoading] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);

  const searchPetTour = async () => {
    if (!region.trim()) {
      alert("지역명을 입력해주세요.");
      return;
    }

    try {
      setLoading(true);
      setSelectedDetail(null);

      const res = await axios.get(`${API_BASE}/api/pet-tour`, {
        params: {
          region: region.trim(),
        },
      });

      setItems(res.data.items || []);
    } catch (error) {
      console.error(error);
      alert("검색 중 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  };

  const getDetail = async (contentId) => {
    try {
      setDetailLoading(true);
      setSelectedDetail(null);

      const res = await axios.get(
        `${API_BASE}/api/pet-detail/${contentId}`
      );

      setSelectedDetail(res.data);
    } catch (error) {
      console.error(error);
      alert("상세정보 조회 중 오류가 발생했습니다.");
    } finally {
      setDetailLoading(false);
    }
  };

  const rawItem =
    selectedDetail?.response?.body?.items?.item;

  const detailItem = Array.isArray(rawItem)
    ? rawItem[0]
    : rawItem || {};

  return (
    <div className="app">
      <header className="hero">
        <div>
          <p className="badge">PET TOUR SERVICE</p>

          <h1>반려동물 동반 여행지 검색</h1>

          <p className="subtitle">
            지역명을 입력하면 반려동물과 함께 갈 수 있는 여행지를
            찾아드립니다.
          </p>
        </div>
      </header>

      <section className="search-section">
        <input
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          placeholder="예: 서울, 부산, 제주, 강릉"
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              searchPetTour();
            }
          }}
        />

        <button onClick={searchPetTour} disabled={loading}>
          {loading ? "검색 중..." : "검색"}
        </button>
      </section>

      <section className="result-summary">
        {loading ? (
          <p>여행지를 검색하고 있습니다...</p>
        ) : (
          <p>검색 결과 {items.length}건</p>
        )}
      </section>

      <main className="content">
        <section className="card-grid">
          {items.map((item) => (
            <article className="tour-card" key={item.contentid}>
              <div className="image-box">
                {item.firstimage ? (
                  <img src={item.firstimage} alt={item.title} />
                ) : (
                  <div className="no-image">
                    <span>🐾</span>
                    <p>이미지 없음</p>
                  </div>
                )}
              </div>

              <div className="card-body">
                <h3>{item.title}</h3>
                <p className="address">{item.addr1 || "주소 정보 없음"}</p>
                <p className="tel">{item.tel || "전화번호 정보 없음"}</p>

                <button
                  className="detail-btn"
                  onClick={() => getDetail(item.contentid)}
                >
                  반려동물 정보 보기
                </button>
              </div>
            </article>
          ))}
        </section>
      </main>
      {selectedDetail && (
        <div className="modal-backdrop" onClick={() => setSelectedDetail(null)}>
          <div className="pet-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <p className="detail-label">PET DETAIL</p>
                <h2>반려동물 동반 정보</h2>
              </div>

              <button className="close-btn" onClick={() => setSelectedDetail(null)}>
                ×
              </button>
            </div>

            <div className="modal-content">
              <div className="info-card">
                <span>동반 조건</span>
                <strong>{detailItem.acmpyNeedMtr || "등록된 정보가 없습니다."}</strong>
              </div>

              <div className="info-card">
                <span>동반 가능 공간</span>
                <strong>{detailItem.acmpyPsblCpam || "등록된 정보가 없습니다."}</strong>
              </div>

              <div className="info-card">
                <span>동반 유형</span>
                <strong>{detailItem.acmpyTypeCd || "등록된 정보가 없습니다."}</strong>
              </div>

              <div className="info-card">
                <span>기타 안내</span>
                <strong>{detailItem.etcAcmpyInfo || "등록된 정보가 없습니다."}</strong>
              </div>

              <div className="info-card">
                <span>사고 위험 요소</span>
                <strong>{detailItem.relaAcdntRiskMtr || "등록된 정보가 없습니다."}</strong>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;