import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { Avatar } from '@/components/data/Display';
import { useToast } from '@/components/feedback/Toast';
import { Field } from '@/components/forms/Field';
import { Input, InputGroup, Select, Textarea } from '@/components/forms/Input';
import { FileInput } from '@/components/forms/Upload';
import { rules, useForm, type Schema } from '@/components/forms/validation';
import { DatePicker } from '@/plugins/datepicker/Pickers';
import { TagInput } from '@/plugins/inputs/Combobox';
import { AccountShell, ME, Section } from './AccountShell';

type Values = { name: string; username: string; email: string; phone: string; title: string; company: string; city: string; website: string; bio: string; pronouns: string };
const schema: Schema<Values> = {
  name: [rules.required('Enter your name.')],
  username: [rules.required('Choose a username.'), rules.pattern(/^[a-z0-9_.]{3,20}$/, 'Use 3–20 lowercase letters, numbers, dots or underscores.')],
  email: [rules.required('Enter your email.'), rules.email()],
  // The demo number is a masked placeholder, so accept it unchanged.
  phone: [rules.custom<string>((v, all) => v === ME.phone || !rules.phoneIN()(v, all), 'Enter a valid 10-digit mobile number.')],
  website: [rules.url()],
  bio: [rules.maxLength(280)],
};

export default function EditProfilePage() {
  const toast = useToast();
  const navigate = useNavigate();
  const form = useForm<Values>({ name: ME.name, username: ME.username, email: ME.email, phone: ME.phone, title: ME.title, company: ME.company, city: ME.city, website: ME.website, bio: ME.bio, pronouns: '' }, schema);
  const [dob, setDob] = useState<Date | null>(ME.dob);
  const [skills, setSkills] = useState(['Operations', 'Supply chain', 'GST compliance', 'Team leadership']);
  const [photo, setPhoto] = useState<string>();

  useEffect(() => () => void (photo && URL.revokeObjectURL(photo)), [photo]);

  const save = form.handleSubmit(async () => {
    await new Promise((r) => setTimeout(r, 800));
    toast.success('Profile saved');
    navigate('/account/profile');
  });

  return (
    <AccountShell title="Edit profile" description="Your name, photo and details are visible to everyone in the workspace.">
      <form noValidate onSubmit={save} className="grid gap-6">
        <Section title="Photo" description="A square image works best. JPG or PNG, up to 2 MB.">
          <div className="flex flex-wrap items-center gap-5">
            {photo ? <img src={photo} alt="New profile photo" className="size-20 rounded-full object-cover" /> : <Avatar name={form.values.name || ME.name} size="xl" />}
            <div className="grid gap-2">
              <FileInput
                accept="image/png,image/jpeg"
                buttonLabel="Upload photo"
                onFiles={(files) => {
                  const f = files[0];
                  if (!f) return;
                  if (f.size > 2 * 1024 * 1024) return void toast.error('That image is too large', 'Choose one under 2 MB.');
                  setPhoto(URL.createObjectURL(f));
                }}
              />
              {photo && (
                <Button size="sm" variant="ghost" tone="danger" icon="trash" onClick={() => setPhoto(undefined)} className="justify-self-start">
                  Remove photo
                </Button>
              )}
            </div>
          </div>
        </Section>

        <Section title="Personal details">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name" required error={form.error('name')}>
              <Input {...form.bind('name')} autoComplete="name" />
            </Field>
            <Field label="Username" required error={form.error('username')} hint={`yourdomain.com/@${form.values.username || 'you'}`}>
              <InputGroup before="@">
                <Input {...form.bind('username')} autoComplete="username" />
              </InputGroup>
            </Field>
            <Field label="Pronouns" optional>
              <Select {...form.bind('pronouns')}>
                <option value="">Don't show</option>
                <option>she/her</option>
                <option>he/him</option>
                <option>they/them</option>
              </Select>
            </Field>
            <Field label="Date of birth" optional hint="Only your day and month are shown, for birthday wishes.">
              <DatePicker value={dob} onChange={setDob} format="dd/MM/yyyy" max={new Date()} aria-label="Date of birth" />
            </Field>
            <Field label="Bio" optional error={form.error('bio')} hint={`${form.values.bio.length}/280`} className="sm:col-span-2">
              <Textarea {...form.bind('bio')} rows={4} />
            </Field>
          </div>
        </Section>

        <Section title="Contact" description="Your email is used to sign in. Changing it sends a confirmation link to the new address.">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Email" required error={form.error('email')}>
              <Input {...form.bind('email')} type="email" icon="mail" autoComplete="email" />
            </Field>
            <Field label="Mobile" optional error={form.error('phone')}>
              <Input {...form.bind('phone')} type="tel" icon="phone" autoComplete="tel" />
            </Field>
            <Field label="City" optional>
              <Input {...form.bind('city')} icon="map-pin" autoComplete="address-level2" />
            </Field>
            <Field label="Website" optional error={form.error('website')}>
              <Input {...form.bind('website')} type="url" icon="globe" autoComplete="url" />
            </Field>
          </div>
        </Section>

        <Section title="Work">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Job title">
              <Input {...form.bind('title')} autoComplete="organization-title" />
            </Field>
            <Field label="Company">
              <Input {...form.bind('company')} autoComplete="organization" />
            </Field>
            <Field label="Skills" hint="Press Enter after each skill." className="sm:col-span-2">
              <TagInput value={skills} onChange={setSkills} placeholder="Add a skill" aria-label="Skills" />
            </Field>
          </div>
        </Section>

        <div className="flex justify-end gap-2">
          <Button variant="outline" tone="secondary" onClick={() => navigate('/account/profile')}>
            Cancel
          </Button>
          <Button type="submit" loading={form.submitting} loadingText="Saving">
            Save profile
          </Button>
        </div>
      </form>
    </AccountShell>
  );
}
