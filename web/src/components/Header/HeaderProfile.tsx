"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import UserIconSvg from "@/assets/icons/user-icon.svg";
import WorkspaceUserIcon from "@/assets/icons/workspace-user.svg";
import FactoryIcon from "@/assets/icons/factory.svg";
import ProfileSettingsIcon from "@/assets/icons/profile-settings.svg";
import ProfileLogoutIcon from "@/assets/icons/profile-logout.svg";
import type { HeaderLabels } from "./HeaderClient";
import { identifyUser, resetPosthog } from "@/lib/posthog/client";

type UserInfo = {
  fullName: string;
  email: string;
  roles: string[];
};

type Props = {
  parentSiteUrl: string;
  apiUrl: string;
  labels: HeaderLabels;
  onOpenChange: (open: boolean) => void;
};

const SELLER_ROLE = "supplier";

function getToken(): string | null {
  const match = document.cookie.split(";").find((c) => c.trim().startsWith("token="));
  if (!match) return null;
  const value = match.trim().slice("token=".length);
  return value.length > 0 ? value : null;
}

export function HeaderProfile({ parentSiteUrl, apiUrl, labels, onOpenChange }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<UserInfo | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const token = getToken();
    if (!token || !apiUrl) return;
    fetch(`${apiUrl}/v2/user/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          setUser({ fullName: data.fullName ?? "", email: data.email ?? "", roles: data.roles ?? [] });
          if (data._id) {
            identifyUser(data);
          }
        }
      })
      .catch(() => {});
  }, [apiUrl]);

  const toggle = useCallback(
    (next: boolean) => {
      setIsOpen(next);
      onOpenChange(next);
    },
    [onOpenChange]
  );

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        toggle(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [toggle]);

  const handleLogOut = () => {
    resetPosthog();
    const past = "expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    document.cookie = `token=; ${past} domain=.globy.com;`;
    document.cookie = `token=; ${past}`;
    document.cookie = `cookieRole=; ${past} domain=.globy.com;`;
    document.cookie = `cookieRole=; ${past}`;
    window.location.href = parentSiteUrl;
  };

  const isSeller = user?.roles?.includes(SELLER_ROLE) ?? false;

  return (
    <div className="header-profile" ref={ref}>
      <button
        className={`ui-header-profile-button${isOpen ? " active" : ""}`}
        onClick={() => toggle(!isOpen)}
        aria-label="Profile menu"
        aria-expanded={isOpen}
      >
        <UserIconSvg className="ui-avatar__icon" aria-hidden />
      </button>

      {isOpen && (
        <div className="header-profile-dropdown">
          {user && (
            <div className="profile-header">
              <div className="profile-name">{user.fullName}</div>
              <div className="profile-email">{user.email}</div>
            </div>
          )}

          <div className="profile-body">
            <a
              href={`${parentSiteUrl}/buyer-space/overview`}
              className="profile-option"
              onClick={() => toggle(false)}
            >
              <WorkspaceUserIcon className="profile-option-icon" aria-hidden />
              <span className="profile-option-label">{labels.buyerSpace}</span>
            </a>

            {isSeller && (
              <a
                href={`${parentSiteUrl}/seller-space/overview`}
                className="profile-option"
                onClick={() => toggle(false)}
              >
                <FactoryIcon className="profile-option-icon" aria-hidden />
                <span className="profile-option-label">{labels.sellerSpace}</span>
              </a>
            )}

            <a
              href={`${parentSiteUrl}/profile/your-account/settings`}
              className="profile-option"
              onClick={() => toggle(false)}
            >
              <ProfileSettingsIcon className="profile-option-icon" aria-hidden />
              <span className="profile-option-label">{labels.settings}</span>
            </a>

            <button className="profile-option profile-option--logout" onClick={handleLogOut}>
              <ProfileLogoutIcon className="profile-option-icon profile-option-icon--logout" aria-hidden />
              <span className="profile-option-label">{labels.logOut}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
