export type UrlModalType = 'welcome' | 'promo' | 'invite' | 'registration';
export type ModalType = UrlModalType;

export interface ModalDescriptor {
  id: string;
  type: ModalType;
  source: 'url';
  queryKey: string;
  params: Record<string, string>;
}

interface UrlModalConfig {
  queryKey: string;
  type: ModalType;
  isOpen: (value: string | null) => boolean;
  params: (value: string | null) => Record<string, string>;
}

const URL_MODAL_CONFIG: UrlModalConfig[] = [
  {
    queryKey: 'welcome',
    type: 'welcome',
    isOpen: (value: string | null) => value === '1',
    params: () => ({}),
  },
  {
    queryKey: 'promo',
    type: 'promo',
    isOpen: (value: string | null) => Boolean(value && value.trim()),
    params: (value: string | null) => ({ code: value?.trim() ?? '' }),
  },
  {
    queryKey: 'invite',
    type: 'invite',
    isOpen: (value: string | null) => Boolean(value && value.trim()),
    params: (value: string | null) => ({ friendId: value?.trim() ?? '' }),
  },
  {
    queryKey: 'signup',
    type: 'registration',
    isOpen: (value: string | null) => value === '1',
    params: () => ({}),
  },
];

export function getUrlModalDescriptors(search: string | URLSearchParams): ModalDescriptor[] {
  const searchParams =
    search instanceof URLSearchParams ? search : new URLSearchParams(search);

  return URL_MODAL_CONFIG.reduce<ModalDescriptor[]>((descriptors, config) => {
    const value = searchParams.get(config.queryKey);

    if (!config.isOpen(value)) {
      return descriptors;
    }

    descriptors.push({
      id: `url:${config.queryKey}`,
      type: config.type,
      source: 'url',
      queryKey: config.queryKey,
      params: config.params(value),
    });

    return descriptors;
  }, []);
}

export function hasUrlModal(search: string | URLSearchParams) {
  return getUrlModalDescriptors(search).length > 0;
}

export function shouldRedirectUnauthenticatedModal({
  pathname,
  search,
}: {
  pathname: string;
  search: string | URLSearchParams;
}) {
  return pathname !== '/register' && hasUrlModal(search);
}

export function removeModalQueryParam(search: string | URLSearchParams, queryKey: string) {
  const searchParams =
    search instanceof URLSearchParams ? new URLSearchParams(search) : new URLSearchParams(search);
  searchParams.delete(queryKey);
  const nextSearch = searchParams.toString();
  return nextSearch ? `?${nextSearch}` : '';
}
