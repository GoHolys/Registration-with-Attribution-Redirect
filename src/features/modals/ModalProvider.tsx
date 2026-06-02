import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { Gift, Mail, Sparkles, Tag, UserRound, X } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import {
  getUrlModalDescriptors,
  removeModalQueryParam,
  shouldRedirectUnauthenticatedModal,
  type ModalDescriptor,
  type ModalType,
} from '../../lib/modalQuery';

interface OpenModalInput {
  type: ModalType;
  params?: Record<string, string>;
}

interface LocalModal extends Omit<ModalDescriptor, 'source' | 'queryKey'> {
  source: 'local';
}

type RenderedModal = ModalDescriptor | LocalModal;

interface ModalContextValue {
  openModal: (input: OpenModalInput) => string;
  closeModal: (id: string) => void;
}

const ModalContext = createContext<ModalContextValue | null>(null);

export function ModalProvider({ children }: { children: ReactNode }) {
  const [localModals, setLocalModals] = useState<LocalModal[]>([]);

  const closeModal = useCallback((id: string) => {
    setLocalModals((current) => current.filter((modal) => modal.id !== id));
  }, []);

  const openModal = useCallback((input: OpenModalInput) => {
    const id = `local:${crypto.randomUUID()}`;
    setLocalModals((current) => [
      ...current,
      {
        id,
        type: input.type,
        source: 'local',
        params: input.params ?? {},
      },
    ]);
    return id;
  }, []);

  const value = useMemo(() => ({ openModal, closeModal }), [closeModal, openModal]);

  return (
    <ModalContext.Provider value={value}>
      {children}
      <ModalRoot localModals={localModals} onCloseLocal={closeModal} />
    </ModalContext.Provider>
  );
}

export function useModalStack() {
  const context = useContext(ModalContext);

  if (!context) {
    throw new Error('useModalStack must be used within ModalProvider');
  }

  return context;
}

function ModalRoot({
  localModals,
  onCloseLocal,
}: {
  localModals: LocalModal[];
  onCloseLocal: (id: string) => void;
}) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const urlModals = useMemo(
    () => getUrlModalDescriptors(location.search),
    [location.search],
  );

  useEffect(() => {
    if (
      !isAuthenticated &&
      shouldRedirectUnauthenticatedModal({
        pathname: location.pathname,
        search: location.search,
      })
    ) {
      navigate(
        {
          pathname: '/register',
          search: location.search,
          hash: location.hash,
        },
        { replace: true },
      );
    }
  }, [isAuthenticated, location.hash, location.pathname, location.search, navigate]);

  const closeUrlModal = useCallback(
    (modal: ModalDescriptor) => {
      navigate(
        {
          pathname: location.pathname,
          search: removeModalQueryParam(location.search, modal.queryKey),
          hash: location.hash,
        },
        { replace: false },
      );
    },
    [location.hash, location.pathname, location.search, navigate],
  );

  const modals: RenderedModal[] = isAuthenticated ? [...urlModals, ...localModals] : [];

  if (modals.length === 0) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-stone-950/45 px-4 py-8">
      {modals.map((modal, index) => (
        <ModalCard
          key={modal.id}
          modal={modal}
          index={index}
          count={modals.length}
          onClose={() =>
            modal.source === 'url' ? closeUrlModal(modal) : onCloseLocal(modal.id)
          }
        />
      ))}
    </div>
  );
}

function ModalCard({
  modal,
  index,
  count,
  onClose,
}: {
  modal: RenderedModal;
  index: number;
  count: number;
  onClose: () => void;
}) {
  const topOffset = (count - index - 1) * 14;
  const content = getModalContent(modal);

  return (
    <section
      aria-modal="true"
      role="dialog"
      aria-labelledby={`${modal.id}-title`}
      className="absolute w-[calc(100vw-2rem)] max-w-md rounded-lg border border-stone-200 bg-white p-6 shadow-soft"
      style={{
        transform: `translate(${topOffset}px, ${topOffset}px)`,
        zIndex: 40 + index,
      }}
    >
      <div className="mb-5 flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
            {content.icon}
          </span>
          <h2 id={`${modal.id}-title`} className="text-lg font-semibold text-stone-950">
            {content.title}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded p-1.5 text-stone-500 transition hover:bg-stone-100 hover:text-stone-900"
          aria-label={`Close ${content.title}`}
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      <p className="text-sm leading-6 text-stone-700">{content.body}</p>
      {content.detail ? (
        <p className="mt-4 rounded-md border border-stone-200 bg-stone-50 px-3 py-2 text-sm font-medium text-stone-900">
          {content.detail}
        </p>
      ) : null}
    </section>
  );
}

function getModalContent(modal: RenderedModal) {
  switch (modal.type) {
    case 'welcome':
      return {
        title: 'Welcome',
        body: 'Your account is active and ready for the next step.',
        icon: <Sparkles className="h-5 w-5" aria-hidden="true" />,
      };
    case 'promo':
      return {
        title: 'Promo',
        body: 'This promotion is available for the current account session.',
        detail: modal.params.code ? `Code: ${modal.params.code}` : undefined,
        icon: <Tag className="h-5 w-5" aria-hidden="true" />,
      };
    case 'invite':
      return {
        title: 'Invite',
        body: 'A friend invitation is attached to this visit.',
        detail: modal.params.friendId ? `Friend ID: ${modal.params.friendId}` : undefined,
        icon: <Mail className="h-5 w-5" aria-hidden="true" />,
      };
    case 'registration':
      return {
        title: 'Registration',
        body: 'The registration modal route is available for authenticated sessions.',
        icon: <UserRound className="h-5 w-5" aria-hidden="true" />,
      };
    default:
      return {
        title: 'Account',
        body: 'Account modal',
        icon: <Gift className="h-5 w-5" aria-hidden="true" />,
      };
  }
}
