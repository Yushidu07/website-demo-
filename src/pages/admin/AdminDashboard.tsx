import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

async function isAdmin() {
  const { data, error } = await supabase.rpc("is_admin");
  if (error) throw error;
  return !!data;
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const qc = useQueryClient();

  const [serviceSlug, setServiceSlug] = useState<string>("graphic-design");
  const [categoryId, setCategoryId] = useState<string>("");
  const [offerId, setOfferId] = useState<string>("");

  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");

  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const adminCheck = useQuery({ queryKey: ["admin"], queryFn: isAdmin, retry: false });

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session?.user) navigate("/admin/login", { replace: true });
    });
  }, [navigate]);

  useEffect(() => {
    if (adminCheck.data === false) navigate("/admin/login", { replace: true });
  }, [adminCheck.data, navigate]);

  const services = useQuery({
    queryKey: ["services"],
    queryFn: async () => {
      const { data, error } = await supabase.from("services").select("id, slug, name").order("name");
      if (error) throw error;
      return data ?? [];
    },
  });

  const categories = useQuery({
    queryKey: ["admin_categories", serviceSlug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("sub_services")
        .select("id, slug, name, services!inner(slug)")
        .eq("services.slug", serviceSlug)
        .order("sort_order", { ascending: true });
      if (error) throw error;
      return data ?? [];
    },
  });

  const offers = useQuery({
    queryKey: ["admin_offers", categoryId],
    enabled: !!categoryId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("service_offers")
        .select("id, slug, name")
        .eq("sub_service_id", categoryId)
        .order("sort_order", { ascending: true });
      if (error) throw error;
      return data ?? [];
    },
  });

  const samples = useQuery({
    queryKey: ["admin_samples", offerId],
    enabled: !!offerId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("service_samples")
        .select("id, kind, title, description, storage_path, external_url")
        .eq("offer_id", offerId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const settings = useQuery({
    queryKey: ["admin_settings"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("global_settings")
        .select("id, whatsapp_number, admin_email, show_footer_stats")
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const academicLinks = useQuery({
    queryKey: ["admin_academic_links"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("academic_links")
        .select("id,audience,link_key,label,url,delay_seconds,is_active,sort_order")
        .order("audience", { ascending: true })
        .order("sort_order", { ascending: true });
      if (error) throw error;
      return (data ?? []) as any[];
    },
  });

  const [whats, setWhats] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [showFooterStats, setShowFooterStats] = useState(true);

  const [audience, setAudience] = useState<"teachers" | "students" | "ncoe" | "guidance">("teachers");
  const [editingLinkId, setEditingLinkId] = useState<string | null>(null);
  const [linkKey, setLinkKey] = useState("");
  const [linkLabel, setLinkLabel] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [linkDelay, setLinkDelay] = useState("5");
  const [linkSort, setLinkSort] = useState("0");
  const [linkActive, setLinkActive] = useState(true);

  useEffect(() => {
    if (settings.data?.whatsapp_number) setWhats(settings.data.whatsapp_number);
    if (settings.data?.admin_email) setAdminEmail(settings.data.admin_email);
    if (typeof (settings.data as any)?.show_footer_stats === "boolean") {
      setShowFooterStats(!!(settings.data as any).show_footer_stats);
    }
  }, [settings.data?.whatsapp_number, settings.data?.admin_email, (settings.data as any)?.show_footer_stats]);

  const publicUrlFor = (storagePath?: string | null) =>
    storagePath ? supabase.storage.from("service-media").getPublicUrl(storagePath).data.publicUrl : null;

  const selectedOfferName = useMemo(
    () => offers.data?.find((o) => o.id === offerId)?.name ?? "",
    [offers.data, offerId],
  );

  const ensureBootstrapAdmin = async () => {
    // If there are no admins yet, the first authenticated user can insert themselves.
    const { data: sessionData } = await supabase.auth.getSession();
    const uid = sessionData.session?.user?.id;
    if (!uid) return;

    const { error } = await supabase.from("admin_roles").insert({ user_id: uid, role: "admin" });
    if (!error) {
      toast.success("Admin role assigned.");
      await qc.invalidateQueries({ queryKey: ["admin"] });
    } else {
      toast.error(error.message);
    }
  };

  const uploadFile = async (file: File) => {
    if (!offerId) throw new Error("Select a sub-category first.");

    setUploading(true);
    try {
      const ext = file.name.split(".").pop()?.toLowerCase() ?? "bin";
      const path = `${serviceSlug}/${offerId}/${crypto.randomUUID()}.${ext}`;

      const { error: uploadError } = await supabase.storage.from("service-media").upload(path, file, {
        upsert: false,
        contentType: file.type || undefined,
      });
      if (uploadError) throw uploadError;

      const kind = file.type.startsWith("image/") ? "image" : "video";
      const { error: insertError } = await supabase.from("service_samples").insert({
        offer_id: offerId,
        sub_service_id: categoryId,
        kind,
        storage_path: path,
        title: title || null,
        description: desc || null,
      } as any);
      if (insertError) throw insertError;

      setTitle("");
      setDesc("");

      await qc.invalidateQueries({ queryKey: ["admin_samples", offerId] });
      toast.success("Uploaded successfully.");
    } finally {
      setUploading(false);
    }
  };

  const addYoutube = async () => {
    if (!offerId) throw new Error("Select a sub-category first.");
    if (!youtubeUrl.trim()) throw new Error("Paste a YouTube link.");

    setUploading(true);
    try {
      const { error } = await supabase.from("service_samples").insert({
        offer_id: offerId,
        sub_service_id: categoryId,
        kind: "youtube",
        external_url: youtubeUrl.trim(),
        title: title || selectedOfferName || null,
        description: desc || null,
      } as any);
      if (error) throw error;

      setYoutubeUrl("");
      setTitle("");
      setDesc("");
      await qc.invalidateQueries({ queryKey: ["admin_samples", offerId] });
      toast.success("YouTube link added.");
    } finally {
      setUploading(false);
    }
  };

  const deleteSample = async (id: string, storagePath?: string | null) => {
    setDeletingId(id);
    try {
      if (storagePath) {
        const { error: removeError } = await supabase.storage.from("service-media").remove([storagePath]);
        if (removeError) throw removeError;
      }
      const { error: deleteError } = await supabase.from("service_samples").delete().eq("id", id);
      if (deleteError) throw deleteError;

      await qc.invalidateQueries({ queryKey: ["admin_samples", offerId] });
      toast.success("Deleted.");
    } finally {
      setDeletingId(null);
    }
  };

  const saveSettings = async () => {
    const row = settings.data;
    if (!row?.id) throw new Error("Settings row missing.");
    const { error } = await supabase
      .from("global_settings")
      .update({ whatsapp_number: whats, admin_email: adminEmail, show_footer_stats: showFooterStats })
      .eq("id", row.id);
    if (error) throw error;
    await qc.invalidateQueries({ queryKey: ["admin_settings"] });
    await qc.invalidateQueries({ queryKey: ["global_settings"] });
    toast.success("Settings saved.");
  };

  const startNewAcademicLink = () => {
    setEditingLinkId(null);
    setLinkKey("");
    setLinkLabel("");
    setLinkUrl("");
    setLinkDelay("5");
    setLinkSort("0");
    setLinkActive(true);
  };

  const startEditAcademicLink = (l: any) => {
    setEditingLinkId(l.id);
    setAudience(l.audience);
    setLinkKey(l.link_key ?? "");
    setLinkLabel(l.label ?? "");
    setLinkUrl(l.url ?? "");
    setLinkDelay(String(l.delay_seconds ?? 5));
    setLinkSort(String(l.sort_order ?? 0));
    setLinkActive(!!l.is_active);
  };

  const saveAcademicLink = async () => {
    if (!linkKey.trim()) throw new Error("Link key is required.");
    if (!linkLabel.trim()) throw new Error("Label is required.");
    if (!linkUrl.trim()) throw new Error("URL is required.");

    const payload = {
      audience,
      link_key: linkKey.trim(),
      label: linkLabel.trim(),
      url: linkUrl.trim(),
      delay_seconds: Math.max(1, parseInt(linkDelay || "5", 10) || 5),
      sort_order: parseInt(linkSort || "0", 10) || 0,
      is_active: linkActive,
    };

    const q = (supabase as any).from("academic_links");
    const { error } = editingLinkId ? await q.update(payload).eq("id", editingLinkId) : await q.insert(payload);
    if (error) throw error;

    await qc.invalidateQueries({ queryKey: ["admin_academic_links"] });
    await qc.invalidateQueries({ queryKey: ["academic_links"] });
    toast.success(editingLinkId ? "Link updated." : "Link created.");
    startNewAcademicLink();
  };

  return (
    <main className="mx-auto w-full max-w-7xl px-6 py-12">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Admin Dashboard</p>
          <h1 className="mt-2 font-display text-4xl tracking-tight">Content Manager</h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Upload samples and update contact settings. Changes appear instantly on the public pages.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="glass" onClick={() => ensureBootstrapAdmin().catch((err) => toast.error(err.message))}>
            Bootstrap Admin
          </Button>
          <Button
            variant="premium"
            onClick={async () => {
              await supabase.auth.signOut();
              navigate("/home");
            }}
          >
            Sign out
          </Button>
        </div>
      </section>

      <section className="mt-10 grid gap-6 lg:grid-cols-3">
        <Card className="glass rounded-3xl lg:col-span-2">
          <CardContent className="p-6">
            <div className="font-display text-2xl tracking-tight">Media Manager</div>
            <p className="mt-2 text-sm text-muted-foreground">Upload JPG/PNG/MP4 or add YouTube links per sub-category.</p>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="grid gap-2">
                <Label>Service</Label>
                <Select
                  value={serviceSlug}
                  onValueChange={(v) => {
                    setServiceSlug(v);
                    setCategoryId("");
                    setOfferId("");
                  }}
                >
                  <SelectTrigger className="glass">
                    <SelectValue placeholder="Select service" />
                  </SelectTrigger>
                  <SelectContent>
                    {(services.data ?? []).map((s) => (
                      <SelectItem key={s.slug} value={s.slug}>
                        {s.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label>Main Category</Label>
                <Select
                  value={categoryId}
                  onValueChange={(v) => {
                    setCategoryId(v);
                    setOfferId("");
                  }}
                >
                  <SelectTrigger className="glass">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {(categories.data ?? []).map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label>Sub-Category</Label>
                <Select value={offerId} onValueChange={setOfferId}>
                  <SelectTrigger className="glass">
                    <SelectValue placeholder="Select sub-category" />
                  </SelectTrigger>
                  <SelectContent>
                    {(offers.data ?? []).map((o) => (
                      <SelectItem key={o.id} value={o.id}>
                        {o.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="mt-6 grid gap-3">
              <Label>Title (optional)</Label>
              <Input
                className="glass"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Reels – before/after"
              />
              <Label>Description (optional)</Label>
              <Textarea
                className="glass"
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                placeholder="What this sample demonstrates…"
              />

              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label>Upload file</Label>
                  <Input
                    className="glass"
                    type="file"
                    accept="image/*,video/*"
                    disabled={uploading}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        uploadFile(f).catch((err) => toast.error(err.message));
                      } else {
                        toast.error("Select a file first.");
                      }
                      e.currentTarget.value = "";
                    }}
                  />
                  {uploading ? <p className="text-xs text-muted-foreground">Uploading…</p> : null}
                </div>
                <div className="grid gap-2">
                  <Label>YouTube link</Label>
                  <div className="flex gap-2">
                    <Input
                      className="glass"
                      value={youtubeUrl}
                      onChange={(e) => setYoutubeUrl(e.target.value)}
                      placeholder="https://youtube.com/watch?v=…"
                      disabled={uploading}
                    />
                    <Button
                      variant="hero"
                      disabled={uploading}
                      onClick={() => addYoutube().catch((err) => toast.error(err.message))}
                    >
                      {uploading ? "Adding…" : "Add"}
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8">
              <div className="font-display text-xl tracking-tight">Current Samples</div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {(samples.data ?? []).map((s) => {
                  const thumb = publicUrlFor(s.storage_path) ?? s.external_url;
                  const isDeleting = deletingId === s.id;
                  return (
                    <Card key={s.id} className="glass rounded-2xl overflow-hidden">
                      {thumb ? (
                        s.kind === "image" ? (
                          <img
                            src={thumb}
                            alt={s.title ?? "sample"}
                            className="h-44 w-full object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <div className="h-44 w-full bg-background/20" />
                        )
                      ) : null}
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="font-display text-lg">{s.title ?? s.kind.toUpperCase()}</div>
                            {s.description ? <p className="mt-1 text-xs text-muted-foreground">{s.description}</p> : null}
                          </div>
                          <Button
                            variant="glass"
                            size="sm"
                            disabled={isDeleting}
                            onClick={() => deleteSample(s.id, s.storage_path).catch((err) => toast.error(err.message))}
                          >
                            {isDeleting ? "Deleting…" : "Delete"}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-6">
          <Card className="glass rounded-3xl">
            <CardContent className="p-6">
              <div className="font-display text-2xl tracking-tight">Settings</div>
              <p className="mt-2 text-sm text-muted-foreground">Update global WhatsApp number and admin email.</p>

              <div className="mt-6 grid gap-3">
                <Label>WhatsApp number (country code included)</Label>
                <Input
                  className="glass"
                  value={whats}
                  onChange={(e) => setWhats(e.target.value)}
                  placeholder="9470…"
                />
                <Label>Admin email (for display)</Label>
                <Input
                  className="glass"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="name@domain.com"
                />

                <div className="mt-2 flex items-center justify-between gap-4 rounded-2xl border border-border/70 bg-background/10 px-4 py-3">
                  <div className="min-w-0">
                    <div className="text-sm font-medium">Show footer stats</div>
                    <div className="mt-1 text-xs text-muted-foreground">Toggle the visits/online bar at the bottom of the site.</div>
                  </div>
                  <Switch checked={showFooterStats} onCheckedChange={setShowFooterStats} />
                </div>

                <Button variant="premium" onClick={() => saveSettings().catch((err) => toast.error(err.message))}>
                  Save
                </Button>
              </div>

              <div className="mt-8">
                <div className="font-display text-xl tracking-tight">Contact Requests</div>
                <p className="mt-2 text-xs text-muted-foreground">
                  (Email submissions are stored in the database; sending can be added later.)
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="glass rounded-3xl">
            <CardContent className="p-6">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <div className="font-display text-2xl tracking-tight">Academic Hub Links</div>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Edit external links used by the Academic Hub (shows a 10s Loading screen, then redirects).
                  </p>
                </div>
                <Button variant="glass" size="sm" onClick={() => startNewAcademicLink()}>
                  New
                </Button>
              </div>

              <div className="mt-6 grid gap-4">
                <div className="grid gap-2">
                  <Label>Audience</Label>
                  <Select value={audience} onValueChange={(v: any) => setAudience(v)}>
                    <SelectTrigger className="glass">
                      <SelectValue placeholder="Select audience" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="teachers">Teachers</SelectItem>
                      <SelectItem value="students">Students</SelectItem>
                      <SelectItem value="ncoe">NCOE Trainees</SelectItem>
                      <SelectItem value="guidance">Special Guidance</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-2">
                  <Label>Existing links</Label>
                  <div className="grid gap-2">
                    {(academicLinks.data ?? [])
                      .filter((l: any) => l.audience === audience)
                      .map((l: any) => (
                        <button
                          key={l.id}
                          type="button"
                          className="group glass rounded-2xl px-4 py-3 text-left transition-[transform,box-shadow,background-color] duration-300 ease-in-out hover:-translate-y-0.5 hover:shadow-glow hover:bg-card/45"
                          onClick={() => startEditAcademicLink(l)}
                        >
                          <div className="text-xs uppercase tracking-[0.25em] text-muted-foreground">{l.link_key}</div>
                          <div className="mt-1 font-display text-lg">{l.label}</div>
                          <div className="mt-1 text-xs text-muted-foreground truncate">{l.url}</div>
                        </button>
                      ))}
                  </div>
                </div>

                <div className="grid gap-3">
                  <Label>Link key (no spaces)</Label>
                  <Input className="glass" value={linkKey} onChange={(e) => setLinkKey(e.target.value)} placeholder="e.g., lesson-plans" />

                  <Label>Button label</Label>
                  <Input className="glass" value={linkLabel} onChange={(e) => setLinkLabel(e.target.value)} placeholder="e.g., Lesson Plans" />

                  <Label>External URL</Label>
                  <Input className="glass" value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} placeholder="https://…" />

                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="grid gap-2">
                      <Label>Delay (seconds)</Label>
                      <Input className="glass" value={linkDelay} onChange={(e) => setLinkDelay(e.target.value)} />
                    </div>
                    <div className="grid gap-2">
                      <Label>Sort order</Label>
                      <Input className="glass" value={linkSort} onChange={(e) => setLinkSort(e.target.value)} />
                    </div>
                    <div className="grid gap-2">
                      <Label>Active</Label>
                      <Select value={linkActive ? "yes" : "no"} onValueChange={(v) => setLinkActive(v === "yes")}>
                        <SelectTrigger className="glass">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="yes">Yes</SelectItem>
                          <SelectItem value="no">No</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <Button variant="premium" onClick={() => saveAcademicLink().catch((err) => toast.error(err.message))}>
                    {editingLinkId ? "Update link" : "Create link"}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </main>
  );
}
