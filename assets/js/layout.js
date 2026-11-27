(() => {
  const path = window.location.pathname.replace(/\\/g, '/');
  let root = '';
  if (path.includes('/pages/products/')) root = '../../../';
  else if (path.includes('/pages/')) root = '../../';

  const headerHtml = `
    <div class="lx-announcement">
      MIỄN PHÍ VẬN CHUYỂN ĐƠN TỪ 200.000Đ &nbsp;·&nbsp; BỘ SƯU TẬP XUÂN HÈ 2025
    </div>
    <header class="lx-header">
      <div class="lx-header-inner">
        <button type="button" class="lx-icon-btn lx-menu-toggle" id="lx-mobile-open" aria-label="Mở menu">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
        </button>

        <a href="${root}index.html" class="lx-logo">
          <img src="${root}assets/images/logo/ShopLogo.png" alt="123CLOTHES">
        </a>

        <nav class="lx-nav" aria-label="Menu chính">
          <a href="${root}pages/categories/hang-moi-ve.html" class="lx-nav-link">Hàng mới</a>
          <a href="${root}pages/categories/bo-suu-tap.html" class="lx-nav-link">Bộ sưu tập</a>
          <div class="lx-dropdown">
            <button type="button" class="lx-dropdown-trigger">Áo</button>
            <div class="lx-dropdown-menu">
              <a href="${root}pages/categories/ao-nam.html">Áo nam</a>
              <a href="${root}pages/categories/ao-nu.html">Áo nữ</a>
            </div>
          </div>
          <div class="lx-dropdown">
            <button type="button" class="lx-dropdown-trigger">Quần</button>
            <div class="lx-dropdown-menu">
              <a href="${root}pages/categories/quan-nam.html">Quần nam</a>
              <a href="${root}pages/categories/quan-nu.html">Quần nữ</a>
            </div>
          </div>
          <a href="${root}pages/categories/chan-vay.html" class="lx-nav-link">Chân váy</a>
          <a href="${root}pages/categories/dam-vay.html" class="lx-nav-link">Đầm</a>
          <div class="lx-dropdown">
            <button type="button" class="lx-dropdown-trigger">Phụ kiện</button>
            <div class="lx-dropdown-menu">
              <a href="${root}pages/categories/giay-dep.html">Giày dép</a>
              <a href="${root}pages/categories/tui-xach.html">Túi xách</a>
              <a href="${root}pages/categories/vi-da.html">Ví da</a>
              <a href="${root}pages/categories/that-lung.html">Thắt lưng</a>
              <a href="${root}pages/categories/mu-non.html">Mũ nón</a>
              <a href="${root}pages/categories/ca-vat.html">Cà vạt</a>
              <a href="${root}pages/categories/no.html">Nơ</a>
            </div>
          </div>
          <a href="${root}pages/news/index.html" class="lx-nav-link">Tạp chí</a>
        </nav>

        <div class="lx-actions">
          <button type="button" class="lx-icon-btn" id="lx-search-open" aria-label="Tìm kiếm">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </button>
          <button type="button" class="lx-icon-btn" id="lx-cart-open" aria-label="Giỏ hàng">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
            <span class="lx-badge" id="lx-cart-badge" style="display:none;">0</span>
          </button>
        </div>
      </div>
    </header>

    <!-- Search Overlay -->
    <div class="lx-search-overlay" id="lx-search-overlay">
      <div class="lx-search-panel">
        <div class="lx-search-bar">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="text" class="lx-search-input" id="lx-search-input" placeholder="Tìm kiếm áo, quần, đầm, phụ kiện...">
          <button type="button" class="lx-icon-btn" id="lx-search-close" aria-label="Đóng tìm kiếm">&times;</button>
        </div>
        <div class="lx-search-results" id="lx-search-results"></div>
      </div>
    </div>

    <!-- Mobile Drawer -->
    <div class="lx-drawer-backdrop" id="lx-drawer-backdrop"></div>
    <nav class="lx-mobile-drawer" id="lx-mobile-drawer" aria-label="Menu di động">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <span style="font-family:var(--font-serif);font-size:18px;font-weight:700;">123CLOTHES</span>
        <button type="button" class="lx-icon-btn" id="lx-mobile-close" style="font-size:22px;">&times;</button>
      </div>
      <a href="${root}pages/categories/hang-moi-ve.html">Hàng mới về</a>
      <a href="${root}pages/categories/bo-suu-tap.html">Bộ sưu tập</a>
      <a href="${root}pages/categories/ao-nam.html">Áo nam</a>
      <a href="${root}pages/categories/ao-nu.html">Áo nữ</a>
      <a href="${root}pages/categories/quan-nam.html">Quần nam</a>
      <a href="${root}pages/categories/quan-nu.html">Quần nữ</a>
      <a href="${root}pages/categories/chan-vay.html">Chân váy</a>
      <a href="${root}pages/categories/dam-vay.html">Đầm</a>
      <a href="${root}pages/categories/giay-dep.html">Giày dép</a>
      <a href="${root}pages/categories/tui-xach.html">Túi xách</a>
      <a href="${root}pages/news/index.html">Tạp chí thời trang</a>
      <a href="${root}pages/info/lien-he.html">Liên hệ</a>
    </nav>

    <!-- Slide-over Cart Drawer -->
    <aside class="lx-cart-drawer" id="lx-cart-drawer" aria-label="Giỏ hàng">
      <div class="lx-drawer-header">
        <h3>Giỏ hàng</h3>
        <button type="button" class="lx-icon-btn" id="lx-cart-close" style="font-size:24px;">&times;</button>
      </div>
      <div class="lx-freeship-bar" id="lx-freeship-bar"></div>
      <div class="lx-drawer-body" id="lx-cart-body"></div>
      <div class="lx-drawer-footer">
        <div class="lx-cart-total">
          <span>Tạm tính</span>
          <span id="lx-cart-total">0 VNĐ</span>
        </div>
        <button type="button" class="lx-btn-primary" id="lx-cart-clear">Xóa giỏ hàng</button>
      </div>
    </aside>
  `;

  const footerHtml = `
    <footer class="lx-footer">
      <div class="lx-footer-grid">
        <div>
          <p class="lx-footer-brand">123CLOTHES</p>
          <p class="lx-footer-desc">
            Thời trang ứng dụng tối giản, chú trọng đường cắt may tinh tế và chất liệu tự nhiên bền vững cho phong cách hằng ngày.
          </p>
          <form class="lx-newsletter" onsubmit="event.preventDefault(); alert('Cảm ơn bạn đã đăng ký nhận bản tin 123CLOTHES!');">
            <input type="email" placeholder="Nhập email nhận ưu đãi..." required>
            <button type="submit">Đăng ký</button>
          </form>
        </div>

        <div>
          <h4>Bộ sưu tập</h4>
          <ul>
            <li><a href="${root}pages/categories/hang-moi-ve.html">Hàng mới về</a></li>
            <li><a href="${root}pages/categories/ao-nam.html">Thời trang Nam</a></li>
            <li><a href="${root}pages/categories/ao-nu.html">Thời trang Nữ</a></li>
            <li><a href="${root}pages/categories/dam-vay.html">Đầm &amp; Váy</a></li>
            <li><a href="${root}pages/categories/tui-xach.html">Phụ kiện</a></li>
          </ul>
        </div>

        <div>
          <h4>Hỗ trợ khách hàng</h4>
          <ul>
            <li><a href="${root}pages/info/huong-dan-chon-size.html">Hướng dẫn chọn size</a></li>
            <li><a href="${root}pages/info/huong-dan-dat-hang.html">Hướng dẫn đặt hàng</a></li>
            <li><a href="${root}pages/info/chinh-sach-doi-hang.html">Chính sách đổi trả</a></li>
            <li><a href="${root}pages/info/chinh-sach-thanh-toan-giao-hang.html">Thanh toán &amp; Giao hàng</a></li>
            <li><a href="${root}pages/info/cau-hoi-thuong-gap.html">Câu hỏi thường gặp</a></li>
          </ul>
        </div>

        <div>
          <h4>Thương hiệu</h4>
          <ul>
            <li><a href="${root}pages/info/gioi-thieu.html">Về 123CLOTHES</a></li>
            <li><a href="${root}pages/news/index.html">Tạp chí phong cách</a></li>
            <li><a href="${root}pages/info/tuyen-dung.html">Tuyển dụng</a></li>
            <li><a href="${root}pages/info/lien-he.html">Hệ thống cửa hàng &amp; Liên hệ</a></li>
            <li><a href="tel:0123456789">Hotline: 0123.456.789</a></li>
          </ul>
        </div>
      </div>

      <div class="lx-footer-bottom">
        <span>&copy; 2025 123CLOTHES. Bảo lưu mọi quyền.</span>
        <span>contact@123clothes.vn &nbsp;·&nbsp; 7:00 – 23:00 mỗi ngày</span>
      </div>
    </footer>
    <button type="button" class="lx-back-top" id="lx-back-top" aria-label="Lên đầu trang">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="18 15 12 9 6 15"/></svg>
    </button>
  `;

  window.LX_ROOT = root;

  const headerMount = document.getElementById('site-header');
  if (headerMount) headerMount.innerHTML = headerHtml;

  const footerMount = document.getElementById('site-footer');
  if (footerMount) footerMount.innerHTML = footerHtml;
})();
