import React, { useEffect, useRef, useState } from 'react';
import { Camera, LoaderCircle, Trash2, Upload, X } from 'lucide-react';
import { useMaternalCare } from '../../context/MaternalCareContext';
import { UserAvatar } from './UserAvatar';

interface MyProfileDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

async function resizeProfilePicture(file: File): Promise<string> {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error('Choose a JPG, PNG, or WebP image.');
  }
  if (file.size > 8 * 1024 * 1024) {
    throw new Error('Choose an image smaller than 8 MB.');
  }

  let image: ImageBitmap;
  try {
    image = await createImageBitmap(file);
  } catch {
    throw new Error('This image could not be opened. Try another photo.');
  }

  const scale = Math.min(1, 512 / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext('2d');
  if (!context) {
    image.close();
    throw new Error('Your browser could not prepare this image.');
  }

  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  return canvas.toDataURL('image/jpeg', 0.82);
}

export const MyProfileDialog: React.FC<MyProfileDialogProps> = ({ isOpen, onClose }) => {
  const {
    currentUser,
    mother,
    nurse,
    updateCurrentUserAvatar,
  } = useMaternalCare();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedAvatar, setSelectedAvatar] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setSelectedAvatar(currentUser.avatar || null);
      setError('');
      setIsSaving(false);
    }
  }, [isOpen, currentUser.avatar]);

  if (!isOpen) return null;

  const isMother = currentUser.role === 'mother';
  const isNurse = currentUser.role === 'nurse';
  const isOwnNurseProfile = isNurse && String(nurse.userId) === currentUser.id;
  const displayName = isMother
    ? mother.name || currentUser.name
    : isOwnNurseProfile
      ? nurse.name
      : currentUser.name;
  const phone = isMother
    ? mother.phone
    : isOwnNurseProfile
      ? nurse.phone
      : currentUser.phone;
  const roleLabel = isMother ? 'Patient' : isNurse ? 'Nurse' : 'Administrator';
  const createdDate = new Date(currentUser.createdAt);
  const memberSince = Number.isNaN(createdDate.getTime())
    ? 'Not available'
    : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(createdDate);
  const hasChanges = selectedAvatar !== (currentUser.avatar || null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      setError('');
      setSelectedAvatar(await resizeProfilePicture(file));
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Could not prepare that image.');
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    setError('');
    try {
      await updateCurrentUserAvatar(selectedAvatar);
      onClose();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Could not save your profile picture.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleClose = () => {
    if (!isSaving) onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-ink-950/55 p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) handleClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="my-profile-title"
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-ink-200 bg-white shadow-2xl"
      >
        <header className="flex items-start justify-between border-b border-ink-200 px-5 py-4 sm:px-6">
          <div>
            <h2 id="my-profile-title" className="text-lg font-bold text-ink-900">My Profile</h2>
            <p className="mt-1 text-sm text-ink-500">Your account details and profile picture.</p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={isSaving}
            aria-label="Close profile"
            className="rounded-lg p-2 text-ink-500 hover:bg-ink-100 disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="max-h-[70vh] overflow-y-auto px-5 py-5 sm:px-6">
          <div className="flex flex-col items-center gap-3 border-b border-ink-100 pb-5">
            <UserAvatar
              src={selectedAvatar}
              name={displayName}
              className="h-24 w-24 text-2xl"
            />
            <div className="flex flex-wrap justify-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                aria-label="Choose a profile picture"
                onChange={handleFileChange}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-lg bg-brand-700 px-3 py-2 text-xs font-semibold text-white hover:bg-brand-800"
              >
                <Camera className="h-4 w-4" />
                Choose photo
              </button>
              {selectedAvatar && (
                <button
                  type="button"
                  onClick={() => { setSelectedAvatar(null); setError(''); }}
                  className="inline-flex items-center gap-2 rounded-lg border border-ink-200 px-3 py-2 text-xs font-semibold text-ink-700 hover:bg-ink-50"
                >
                  <Trash2 className="h-4 w-4" />
                  Remove photo
                </button>
              )}
            </div>
            <p className="text-center text-xs text-ink-500">
              JPG, PNG, or WebP · up to 8 MB. Photos are resized before saving.
            </p>
          </div>

          <dl className="mt-4 divide-y divide-ink-100">
            {[
              ['Name', displayName],
              ['Email', currentUser.email],
              ['Account type', roleLabel],
              ...(phone ? [['Phone', phone]] : []),
              ...(isOwnNurseProfile && nurse.department
                ? [['Department', nurse.department]]
                : []),
              ['Account status', currentUser.status === 'active' ? 'Active' : 'Deactivated'],
              ['Member since', memberSince],
            ].map(([label, value]) => (
              <div key={label} className="flex items-start justify-between gap-4 py-3">
                <dt className="text-sm text-ink-500">{label}</dt>
                <dd className="max-w-[65%] break-words text-right text-sm font-medium text-ink-900">
                  {value || 'Not provided'}
                </dd>
              </div>
            ))}
          </dl>

          {error && (
            <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}
        </div>

        <footer className="flex justify-end gap-2 border-t border-ink-200 bg-ink-50 px-5 py-4 sm:px-6">
          <button
            type="button"
            onClick={handleClose}
            disabled={isSaving}
            className="rounded-lg px-4 py-2 text-sm font-semibold text-ink-700 hover:bg-ink-100 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!hasChanges || isSaving}
            className="inline-flex items-center gap-2 rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSaving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            Save photo
          </button>
        </footer>
      </section>
    </div>
  );
};
