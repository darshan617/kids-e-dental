"use client";

import Image from "next/image";
import React, { useEffect, useRef, useState } from "react";
import Cookies from "js-cookie";
import Logo from "@/assets/images/KidseDental_Logo.png";
import distributorImg from "@/assets/images/home/distributorImg.png";
import styles from "@/components/Layout/header/Header.module.css";
import { useRouter } from "next/router";
import AuthPopup from "@/common-component/auth-popup/AuthPopup";
import { BsCart, BsSearch } from "react-icons/bs";
import { FaRegHeart } from "react-icons/fa";
import { IoSearchOutline } from "react-icons/io5";
import {
  HiOutlinePower,
  HiOutlineUser,
  HiOutlineShoppingBag,
  HiOutlineSquares2X2,
  HiOutlineCube,
  HiOutlineHome,
} from "react-icons/hi2";
import Link from "next/link";
import { useGetCartQuery } from "@/redux/apis/addToCartApi";
import { useToast } from "@/custom-hooks/toast/ToastProvider";
import { useDispatch } from "react-redux";
import { apiSlice } from "@/redux/apiSlice";
import { useLocation } from "@/custom-hooks/location/Location";
import { useGetSearchQueryQuery } from "@/redux/apis/searchApi";
import { useGetCategoryDataQuery } from "@/redux/apis/categoryApi";

const SEARCH_HISTORY_COOKIE = "SH";
const SEARCH_HISTORY_LIMIT = 5;

const TOP_BAR_LINKS = [
  {
    id: "distributor",
    label: "Become a Distributor",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
        <path d="M200.7,80.1l49.7-49.7c3.1-3.1,8.2-3.1,11.3,0l49.7,49.7c3.1,3.1,3.1,8.2,0,11.3c-1.6,1.6-3.6,2.3-5.7,2.3H277v58.6c0,4.4-3.6,8-8,8h-25.9c-4.4,0-8-3.6-8-8V93.8h-28.8c-4.4,0-8-3.6-8-8C198.3,83.6,199.2,81.5,200.7,80.1L200.7,80.1z M460,114.8c-1.5-1.5-3.5-2.4-5.7-2.4c-4.4,0-8,3.6-8,8v28.7l-0.8,0c-46.3-0.8-79.4-1.4-82.4,66.4c-0.3,2.5,0.7,5.1,2.8,6.9c3.4,2.8,8.4,2.4,11.2-1c5-5.9,8.8-11,11.9-15.2c8.6-11.6,11.6-15.7,32.3-15.5c7.5,0.1,12,0.1,16.5,0.2c2.6,0,5.3,0.1,8.6,0.1v28.9c0,2,0.8,4.1,2.4,5.6c3.1,3.1,8.2,3.1,11.3,0l49.7-49.7c3.1-3.1,3.1-8.2,0-11.3L460,114.8z M2.3,164.5c-3.1,3.1-3.1,8.2,0,11.3l49.7,49.7c3.1,3.1,8.2,3.1,11.3,0c1.6-1.6,2.4-3.6,2.4-5.6v-28.9c3.3,0,5.9-0.1,8.6-0.1c4.5-0.1,9-0.1,16.5-0.2c20.7-0.2,23.7,3.9,32.3,15.5c3.1,4.2,6.8,9.2,11.9,15.2c2.8,3.4,7.9,3.8,11.2,1c2.1-1.8,3-4.4,2.8-6.9c-3-67.8-36.2-67.2-82.4-66.4l-0.8,0v-28.7c0-4.4-3.6-8-8-8c-2.2,0-4.2,0.9-5.7,2.4L2.3,164.5z M256,293.8l143.4-42.3l-137.2-52c-4.1-1.6-8.2-1.6-12.4,0l-137.3,52L256,293.8z M411.4,264.5c-0.4,0.2-0.8,0.3-1.2,0.4L264,308.1v175.8L399.3,444c7.5-2.2,12.5-8.9,12.5-16.8v-159C411.8,267,411.7,265.7,411.4,264.5L411.4,264.5z M248,308.1L101.8,265c-0.4-0.1-0.8-0.3-1.2-0.4c-0.3,1.2-0.4,2.4-0.4,3.7v159c0,7.9,5,14.5,12.5,16.8L248,483.9L248,308.1z" />
      </svg>
    ),
    url: "/become-a-distributor",
  },
  {
    id: "help",
    label: "Help Center",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
        <path d="M256,28.5c-89.4,0-164.7,61-179.4,142.3H63.5c-19.4,0-35,15.6-35,35v100.3c0,19.4,15.6,35,35,35h16.8c19.4,0,35-15.6,35-35V199.8c0-71.6,61.6-130,140.6-130c79,0,140.7,58.4,140.7,130v112.3c0,71.6-61.6,130-140.7,130c-11.4,0-20.7,9.3-20.7,20.7c0,11.4,9.3,20.7,20.7,20.7c89.4,0,164.7-61,179.4-142.3h13.1c19.4,0,35-15.6,35-35V205.9c0-19.4-15.6-35-35-35h-13.1C420.7,89.5,345.4,28.5,256,28.5L256,28.5z M212.1,338.5c-12.9,0-23.7,10.8-19.3,22.8c9.3,25.9,34.1,44.3,63.2,44.3c29.1,0,53.8-18.5,63.2-44.3c4.4-12-6.5-22.8-19.3-22.8H212.1z" />
      </svg>
    ),
    url: "/help-center",
  },
];

const MENU_COLUMN_COUNT = 4;

const buildProductColumns = (categories = []) => {
  const items = categories.map((category) => ({
    id: category.id,
    label: category.name,
    products: (category.subcategories ?? []).map((sub) => ({
      id: sub.id,
      label: sub.name,
      slug: sub.slug,
    })),
  }));

  if (!items.length) return [];

  const columnCount = Math.min(MENU_COLUMN_COUNT, items.length);
  const baseSize = Math.floor(items.length / columnCount);
  const extra = items.length % columnCount;
  const columns = [];
  let cursor = 0;

  for (let index = 0; index < columnCount; index += 1) {
    const size = baseSize + (index >= columnCount - extra ? 1 : 0);
    columns.push(items.slice(cursor, cursor + size));
    cursor += size;
  }

  return columns;
};

const NAVIGATION_MENU = [
  { id: 1, label: "About Us", url: "/about-us" },
  { id: 2, label: "Products", isDropdown: true },
  {
    id: 3,
    label: "Catalogue",
    url: "/pdf/Kids-e-Dental_Brochure_C2C.pdf",
    target: "_blank",
  },
  { id: 4, label: "Education", url: "/education" },
  { id: 5, label: "Case Studies", url: "/case-study" },
  { id: 6, label: "Contact Us", url: "/contact-us" },
];

const USER_MENU_ITEMS = [
  { label: "My Profile", href: "/my-profile", icon: HiOutlineUser },
  { label: "My Orders", href: "/", icon: HiOutlineShoppingBag },
  { label: "My Wishlist", href: "/my-wishlist", icon: FaRegHeart },
];

const readUserDataFromCookie = () => {
  const raw = Cookies.get("userData");
  if (!raw) return null;
  try {
    return JSON.parse(decodeURIComponent(raw));
  } catch {
    return null;
  }
};

const readSearchHistoryFromCookie = () => {
  try {
    const saved = JSON.parse(Cookies.get(SEARCH_HISTORY_COOKIE) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

// 👇 change the product route if yours is different
const getSuggestionUrl = (item) =>
  item.type === "product"
    ? `/product-details/${item.slug}`
    : `/product-category/${item.slug}`;

const Header = () => {
  const router = useRouter();
  const { showToast } = useToast();
  const dispatch = useDispatch();
  const headerRef = useRef(null);
  const userMenuRef = useRef(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [isLogoutLoading, setIsLogoutLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [debounceSearch, setDebounceSearch] = useState("");
  const [searchHistory, setSearchHistory] = useState([]);

  const { data: cartData } = useGetCartQuery();
  const cartItems = Array.isArray(cartData?.data) ? cartData.data : [];

  const {
    data: categoryData,
    isLoading: categoriesLoading,
    isError: categoriesError,
  } = useGetCategoryDataQuery();
  const productColumns = buildProductColumns(categoryData?.data ?? []);

  const { isIndia, flag } = useLocation();
  const syncUser = () => setUser(readUserDataFromCookie());

  useEffect(() => {
    syncUser();
  }, []);

  // load search history once on mount
  useEffect(() => {
    setSearchHistory(readSearchHistoryFromCookie());
  }, []);

  const isLoggedIn = !!user;
  const userInitial = user?.name?.trim()?.charAt(0)?.toUpperCase() || "U";

  const toggleUserMenu = () => setUserMenuOpen((prev) => !prev);
  const closeUserMenu = () => setUserMenuOpen(false);

  // ---------- Active tab (mobile bottom bar) ----------
  const isActive = (key) => {
    const path = router.pathname;
    if (key === "home") return path === "/";
    if (key === "products") return path.startsWith("/product");
    if (key === "cart") return path.startsWith("/my-cart");
    if (key === "wishlist") return path.startsWith("/my-wishlist");
    if (key === "account") return path.startsWith("/my-profile");
    return false;
  };

  const activeCls = (key) => (isActive(key) ? styles.activeTab : "");

  // ---------- Search suggestions (API) ----------
  const { data, isFetching } = useGetSearchQueryQuery(
    { search_query: debounceSearch },
    { skip: !debounceSearch.trim() },
  );

  const suggestions = Array.isArray(data?.data) ? data.data : [];
  const showSuggestions = !!searchQuery.trim();

  // ---------- Search history (cookie) ----------
  const saveSearch = (term) => {
    const value = (term || "").trim();
    if (!value) return;

    const updated = [
      value,
      ...searchHistory.filter((t) => t.toLowerCase() !== value.toLowerCase()),
    ].slice(0, SEARCH_HISTORY_LIMIT);

    setSearchHistory(updated);
    Cookies.set(SEARCH_HISTORY_COOKIE, JSON.stringify(updated), {
      expires: 30,
    });
  };

  const clearSearchHistory = () => {
    setSearchHistory([]);
    Cookies.remove(SEARCH_HISTORY_COOKIE);
  };

  const resetSearchInput = () => {
    setSearchQuery("");
    setDebounceSearch("");
  };

  // called when a suggestion is clicked
  const closeSearch = (term) => {
    saveSearch(term || searchQuery);
    resetSearchInput();
    document.getElementById("searchWrapper")?.classList.remove("show");
  };

  const handleSearchKeyDown = (e) => {
    if (e.key !== "Enter") return;
    const value = searchQuery.trim();
    if (!value) return;

    saveSearch(value);
    resetSearchInput();
    document.getElementById("searchWrapper")?.classList.remove("show");
    // 👇 change to your full search results page
    router.push(`/search?query=${encodeURIComponent(value)}`);
  };

  const handleHistoryClick = (term) => {
    setSearchQuery(term);
    setDebounceSearch(term);
  };

  const closeSidebar = (callback) => {
    const sidebar = document.getElementById("navigation");
    if (!sidebar || !sidebar.classList.contains("show")) {
      callback?.();
      return;
    }
    const closeButton = sidebar.querySelector('[aria-label="Close"]');
    if (!closeButton) return;
    sidebar.addEventListener("hidden.bs.offcanvas", () => callback?.(), {
      once: true,
    });
    closeButton.click();
  };

  // ---------- Logout ----------
  const handleLogout = async () => {
    setIsLogoutLoading(true);
    try {
      Cookies.remove("userData");
      Cookies.remove("token");
      dispatch(apiSlice.util.invalidateTags(["Cart"]));
      setUser(null);
      closeUserMenu();
      router.push("/");
      showToast("Logout Successfull", "success");
    } catch (error) {
      console.log(error, "error");
    } finally {
      setIsLogoutLoading(false);
    }
  };

  // debounce the search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebounceSearch(searchQuery);
    }, 400);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    if (!userMenuOpen) return;

    const onClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") setUserMenuOpen(false);
    };

    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [userMenuOpen]);

  useEffect(() => {
    let ticking = false;

    function stickyRelocate() {
      const windowTop = window.scrollY || window.pageYOffset;
      const pageBody = document.querySelector(".pageBody");
      if (!pageBody) return;

      const isStuck = pageBody.classList.contains("stick");
      if (!isStuck && windowTop > 120) {
        pageBody.classList.add("stick");
      } else if (isStuck && windowTop < 20) {
        pageBody.classList.remove("stick");
      }
    }

    function onScroll() {
      if (!ticking) {
        requestAnimationFrame(() => {
          stickyRelocate();
          ticking = false;
        });
        ticking = true;
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    stickyRelocate();

    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <header ref={headerRef} className={`${styles.pageHeader} w-100`}>
      <div
        className={`${styles.headTop} bg-black text-white py-sm-3 py-1 container-fluid sitePadding`}
      >
        <div className="row">
          <div className="col text-center text-lg-start">
            India's Dedicated Pediatric Dental Products Brand
          </div>
          <div className="col-auto d-none d-lg-block">
            <div className={`${styles.headTopLinks} d-flex gap-5`}>
              <div
                key={flag?.name}
                className="col-auto d-flex justify-content-between align-items-center gap-1"
              >
                <Image src={flag?.image} width={15} height={10} alt="" />
                <p className="m-0">{flag?.name}</p>
              </div>
              {TOP_BAR_LINKS?.map((link) => (
                <div key={link?.id} className="col-auto">
                  <Link href={link?.url}>
                    {link?.icon} {link?.label}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white py-3 container-fluid sitePadding">
        <div className="row justify-content-between align-items-center">
          <div className="col-auto order-xl-1">
            <Link href={"/"} className={styles.pgLogo}>
              <Image
                src={Logo}
                alt=""
                className={styles.pgLogoImg}
                sizes="(min-width: 1200px) 20vw, 200px"
              />
            </Link>
          </div>
          <div className="col-auto order-xl-3">
            <div
              className={`${styles.headBtns} d-flex gap-xxl-4 gap-sm-3 gap-2 align-items-center`}
            >
              <div className={styles.searchAction}>
                <button
                  className={`${styles.headBtn} headBtn rounded-circle searchMenuBtn`}
                  title="Search"
                  type="button"
                  data-bs-toggle="collapse"
                  data-bs-target="#searchWrapper"
                  aria-expanded="false"
                  aria-controls="searchWrapper"
                >
                  <BsSearch size={28} />
                </button>
              </div>

              {/* Desktop: Products / Account / Cart in the header.
                  Mobile (<576px): becomes the fixed bottom tab bar
                  Home | Products | Cart | Wishlist | Account */}
              <div
                className={styles.actionBar}
                aria-label="Account and shopping actions"
              >
                {/* HOME (mobile only) */}
                <div className={styles.homeAction}>
                  <Link
                    href="/"
                    className={`${styles.headBtn} rounded-circle ${activeCls("home")}`}
                    title="Home"
                  >
                    <HiOutlineHome size={28} />
                    <span className={styles.mobileLabel}>Home</span>
                  </Link>
                </div>

                {/* PRODUCTS */}
                <div className={styles.productAction}>
                  <Link
                    href="/product-listing"
                    className={`${styles.headBtn} rounded-circle ${activeCls("products")}`}
                    title="Products"
                  >
                    <HiOutlineSquares2X2 size={28} />
                    <span className={styles.mobileLabel}>Products</span>
                  </Link>
                </div>

                {/* CART */}
                {isIndia && (
                  <div className={styles.cartAction}>
                    <Link
                      href="/my-cart"
                      className={`${styles.headBtn} rounded-circle position-relative ${activeCls("cart")}`}
                      title="Cart"
                    >
                      {cartItems?.length > 0 && (
                        <span className={`${styles.badge} bgPrimary`}>
                          {cartItems?.length}
                        </span>
                      )}
                      <BsCart size={28} />
                      <span className={styles.mobileLabel}>Cart</span>
                    </Link>
                  </div>
                )}

                {/* WISHLIST (mobile only) */}
                {isIndia && (
                  <div className={styles.wishlistAction}>
                    <Link
                      href="/my-wishlist"
                      className={`${styles.headBtn} rounded-circle ${activeCls("wishlist")}`}
                      title="Wishlist"
                      onClick={(e) => {
                        if (!isLoggedIn) {
                          e.preventDefault();
                          setIsAuthOpen(true);
                        }
                      }}
                    >
                      <FaRegHeart size={28} />
                      <span className={styles.mobileLabel}>Wishlist</span>
                    </Link>
                  </div>
                )}

                {/* ACCOUNT (last = right corner on mobile) */}
                {isIndia && (
                  <div
                    className={`position-relative ${styles.profileAction}`}
                    ref={userMenuRef}
                  >
                    {isLoggedIn ? (
                      <>
                        <button
                          className={`${styles.avatarBtn} bgPrimary rounded-circle ${activeCls("account")}`}
                          title={user?.name || "Account"}
                          type="button"
                          aria-haspopup="menu"
                          aria-expanded={userMenuOpen}
                          onClick={() => {
                            if (
                              window.matchMedia("(max-width: 575.98px)").matches
                            ) {
                              closeUserMenu();
                              router.push("/my-profile");
                            } else {
                              toggleUserMenu();
                            }
                          }}
                        >
                          <span className={styles.desktopInitial}>
                            {userInitial}
                          </span>
                          <span className={styles.mobileInitial}>
                            {userInitial}
                          </span>
                          <span className={styles.mobileLabel}>Account</span>
                        </button>

                        {userMenuOpen && (
                          <div className={`${styles.userDropdown}`} role="menu">
                            <div className={`${styles.userDropdownHeader}`}>
                              <div
                                className={`${styles.userAvatar} .bgPrimary`}
                              >
                                <span>{userInitial}</span>
                              </div>
                              <p className={`${styles.userName}`}>
                                {user?.name}
                              </p>
                            </div>

                            <ul className={`${styles.userMenuList}`}>
                              {USER_MENU_ITEMS?.map((item) => {
                                const Icon = item?.icon;
                                return (
                                  <li
                                    key={item?.label}
                                    className={
                                      item.href === "/my-wishlist"
                                        ? styles.desktopWishlist
                                        : undefined
                                    }
                                  >
                                    <Link
                                      href={item?.href || "#"}
                                      className={`${styles.userMenuLink}`}
                                      onClick={closeUserMenu}
                                      role="menuitem"
                                    >
                                      <span
                                        className={`${styles.userMenuIcon}`}
                                      >
                                        <Icon size={20} />
                                      </span>
                                      <span>{item?.label}</span>
                                    </Link>
                                  </li>
                                );
                              })}
                            </ul>

                            <div className={`${styles.userSignOutWrap}`}>
                              <button
                                type="button"
                                className={`${styles.userSignOutBtn}`}
                                onClick={handleLogout}
                                disabled={isLogoutLoading}
                              >
                                <HiOutlinePower size={18} />
                                <span>
                                  {isLogoutLoading
                                    ? "Logging out..."
                                    : "Logout"}
                                </span>
                              </button>
                            </div>
                          </div>
                        )}
                      </>
                    ) : (
                      <>
                        <button
                          className={`${styles.headBtn} rounded-circle d-sm-none ${activeCls("account")}`}
                          title="Login"
                          type="button"
                          onClick={() => setIsAuthOpen(true)}
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            fill="currentColor"
                            viewBox="0 0 16 16"
                          >
                            <path d="M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6m2-3a2 2 0 1 1-4 0 2 2 0 0 1 4 0m4 8c0 1-1 1-1 1H3s-1 0-1-1 1-4 6-4 6 3 6 4m-1-.004c-.001-.246-.154-.986-.832-1.664C11.516 10.68 10.289 10 8 10s-3.516.68-4.168 1.332c-.678.678-.83 1.418-.832 1.664z" />
                          </svg>
                          <span className={styles.mobileLabel}>Account</span>
                        </button>
                        <button
                          className={`${styles.loginBtn} ctaBtn d-none d-sm-block`}
                          title="Login"
                          type="button"
                          onClick={() => setIsAuthOpen(true)}
                        >
                          Login/Signup
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>

              <div className="d-xl-none">
                <button
                  type="button"
                  className={`${styles.headBtn} rounded-circle`}
                  title="Menu"
                  data-bs-toggle="offcanvas"
                  data-bs-target="#navigation"
                  aria-controls="navigation"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="currentColor"
                    viewBox="0 0 16 16"
                  >
                    <path
                      fillRule="evenodd"
                      d="M2.5 12a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </div>
          <div
            className={`${styles.navigation} col order-xl-2 offcanvas-xl offcanvas-end`}
            id="navigation"
          >
            <div className="d-xl-none w-100 px-3 py-2 text-end position-absolute start-0 z-3">
              <button
                type="button"
                className={`${styles.headBtn} rounded-circle float-end`}
                aria-label="Close"
                data-bs-dismiss="offcanvas"
                data-bs-target="#navigation"
                style={{ height: "2rem", aspectRatio: "1" }}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="currentColor"
                  viewBox="0 0 16 16"
                >
                  <path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8z" />
                </svg>
              </button>
            </div>

            <ul className={`${styles.siteMenu} d-xl-flex justify-content-end`}>
              {/* My Account section: only when logged in */}
              {isIndia && isLoggedIn && (
                <li className={styles.sidebarAccount}>
                  <div className={styles.accountHeading}>My Account</div>
                  <div className={styles.sidebarUser}>
                    <span className={styles.sidebarAvatar}>{userInitial}</span>
                    <div className={styles.sidebarUserInfo}>
                      <small>Welcome,</small>
                      <strong>{user?.name}</strong>
                    </div>
                  </div>
                  {USER_MENU_ITEMS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.label}
                        type="button"
                        className={styles.sidebarAccountLink}
                        onClick={() =>
                          closeSidebar(() => router.push(item.href))
                        }
                      >
                        <Icon size={22} />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </li>
              )}
              {NAVIGATION_MENU?.map((menuItem) => (
                <li key={menuItem?.id}>
                  {menuItem?.isDropdown ? (
                    <>
                      <a
                        href="#productMenu"
                        role="button"
                        data-bs-toggle="collapse"
                      >
                        {menuItem?.label}
                      </a>
                      <div
                        className={`${styles.subMenu} container-fluid sitePadding collapse`}
                        id="productMenu"
                      >
                        <div className="row gx-xl-5 gx-4 py-xl-4">
                          <div className="col-xl-4 col-12">
                            <div className="p-3 mb-4 mb-xl-0 bgPrimary rounded-3 overflow-hidden position-relative">
                              <Image
                                src={distributorImg}
                                alt=""
                                className="w-100 h-auto mb-5"
                              />
                              <div className="position-absolute bottom-0 py-4 w-100 d-flex justify-content-center">
                                <Link
                                  href="/product-listing"
                                  className="ctaBtn white arw d-inline-block shadow-lg"
                                >
                                  View All Products
                                </Link>
                              </div>
                            </div>
                          </div>

                          <div className="col-xl col-12">
                            {categoriesLoading ? (
                              <p className="mb-0">Loading products...</p>
                            ) : categoriesError ? (
                              <p className="mb-0">Failed to load products.</p>
                            ) : (
                              <div className="row row-cols-1 row-cols-xl-4">
                                {productColumns.map((column, colIndex) => (
                                  <div className="col" key={colIndex}>
                                    {column.map((category) => (
                                      <div
                                        key={category.id}
                                        className={`${styles.subMenuBox} vstack gap-1`}
                                      >
                                        <a
                                          className={styles.subMenuBtn}
                                          role="button"
                                          data-bs-toggle="collapse"
                                          href={`#mcat_${category.id}`}
                                          aria-expanded="false"
                                        >
                                          {category.label}
                                        </a>
                                        <div
                                          className="collapse d-xl-block"
                                          id={`mcat_${category.id}`}
                                        >
                                          <ul className="row g-1">
                                            {category.products.map(
                                              (product) => (
                                                <li key={product.id}>
                                                  <Link
                                                    href={
                                                      product.slug
                                                        ? `/product-category/${product.slug}`
                                                        : "#"
                                                    }
                                                  >
                                                    {product.label}
                                                  </Link>
                                                </li>
                                              ),
                                            )}
                                          </ul>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </>
                  ) : menuItem?.target === "_blank" ? (
                    <a
                      href={menuItem?.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {menuItem?.label}
                    </a>
                  ) : (
                    <a onClick={() => router.push(menuItem?.url)}>
                      {menuItem?.label}
                    </a>
                  )}
                </li>
              ))}
              {isIndia && isLoggedIn && (
                <li className={styles.sidebarLogoutItem}>
                  <button
                    type="button"
                    className={styles.sidebarLogoutBtn}
                    disabled={isLogoutLoading}
                    onClick={() => closeSidebar(handleLogout)}
                  >
                    <HiOutlinePower size={22} />
                    <span>{isLogoutLoading ? "Logging out..." : "Logout"}</span>
                  </button>
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>

      {/* ---------------- Search panel ---------------- */}
      <div className={`${styles.searchWrapper} collapse`} id="searchWrapper">
        <div
          className="pt-sm-5 py-2 container-fluid sitePadding"
          style={{ background: "#f3f3f3" }}
        >
          <div className={`${styles.searchContainer} mx-auto vstack gap-4`}>
            <div
              className={`${styles.searchBarWrap} overflow-hidden d-flex align-items-center`}
            >
              <IoSearchOutline size={28} className="ms-2" />
              <input
                type="search"
                placeholder="Search for products, category and more"
                className={`${styles.searchBar} w-100 h-100 px-5 rounded-pill`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e?.target?.value)}
                onKeyDown={handleSearchKeyDown}
              />
            </div>

            {showSuggestions ? (
              /* ---------- Suggestions from API ---------- */
              <div className={styles.suggestBox}>
                {isFetching || searchQuery !== debounceSearch ? (
                  <div className={styles.suggestState}>Searching…</div>
                ) : suggestions.length > 0 ? (
                  <ul className={styles.suggestList}>
                    {suggestions.map((item) => (
                      <li key={`${item.type}-${item.slug}`}>
                        <Link
                          href={getSuggestionUrl(item)}
                          className={styles.suggestItem}
                          onClick={() => closeSearch(item.name)}
                        >
                          <span className={styles.suggestIcon}>
                            {item.type === "product" ? (
                              <HiOutlineCube size={20} />
                            ) : (
                              <HiOutlineSquares2X2 size={20} />
                            )}
                          </span>
                          <span className={styles.suggestName}>
                            {item.name}
                          </span>
                          <span
                            className={`${styles.suggestType} ${
                              item.type === "product"
                                ? styles.typeProduct
                                : styles.typeCategory
                            }`}
                          >
                            {item.type === "product" ? "Product" : "Category"}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className={styles.suggestState}>
                    No results for “{debounceSearch}”
                  </div>
                )}
              </div>
            ) : (
              /* ---------- Recent + Trending (input empty) ---------- */
              <div className="vstack gap-3">
                {searchHistory.length > 0 && (
                  <div className="row align-items-center suggestWrap g-0">
                    <div
                      className={`${styles.suggestTitle} col mb-1 d-flex justify-content-between`}
                    >
                      <span>Recent Searches :</span>
                      <button
                        type="button"
                        className={styles.clearHistoryBtn}
                        onClick={clearSearchHistory}
                      >
                        Clear
                      </button>
                    </div>
                    <div className="col-12">
                      <div className="hstack flex-wrap gap-2">
                        {searchHistory.map((term) => (
                          <button
                            key={term}
                            type="button"
                            className={styles.suggestTag}
                            onClick={() => handleHistoryClick(term)}
                          >
                            {term}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="d-flex justify-content-center">
              <button
                className={`${styles.searchClose} ${styles.headBtn} rounded-circle bg-white`}
                data-bs-toggle="collapse"
                data-bs-target="#searchWrapper"
                aria-expanded="true"
                onClick={() => saveSearch(searchQuery)}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="currentColor"
                  viewBox="0 0 16 16"
                >
                  <path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8z" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
      <AuthPopup
        isOpen={isAuthOpen}
        onClose={() => {
          setIsAuthOpen(false);
          syncUser();
        }}
      />
    </header>
  );
};

export default Header;
