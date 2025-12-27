const handleUploadSchedule = async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;

  setUploading(true);

  const resetInput = () => {
    try { e.target.value = ""; } catch {}
  };

  const fail = (title, detail) => {
    console.error(title, detail);
    toast.error(detail ? `${title}: ${detail}` : title);
  };

  const normalizeLLMResult = (raw) => {
    // Try common patterns:
    // 1) { classes: [...] }
    // 2) { data: { classes: [...] } }
    // 3) { result: { classes: [...] } }
    // 4) { output: "json string" } or { text: "json string" } or raw is a string
    if (!raw) return null;

    if (raw?.classes && Array.isArray(raw.classes)) return raw;
    if (raw?.data?.classes && Array.isArray(raw.data.classes)) return raw.data;
    if (raw?.result?.classes && Array.isArray(raw.result.classes)) return raw.result;

    const maybeString =
      typeof raw === "string"
        ? raw
        : typeof raw?.output === "string"
        ? raw.output
        : typeof raw?.text === "string"
        ? raw.text
        : typeof raw?.content === "string"
        ? raw.content
        : null;

    if (maybeString) {
      try {
        const parsed = JSON.parse(maybeString);
        if (parsed?.classes && Array.isArray(parsed.classes)) return parsed;
      } catch (err) {
        // Not JSON or not parseable
      }
    }

    return null;
  };

  try {
    if (!user?.email || !user?.school_id || !user?.grade_id || !user?.class_id) {
      fail("Cannot upload schedule", "Missing school/grade/class on your user profile.");
      resetInput();
      return;
    }

    const { file_url } = await base44.integrations.Core.UploadFile({ file });

    const rawLLM = await base44.integrations.Core.InvokeLLM({
      prompt: `Analyze this school schedule image and extract all classes shown.

Extract the following for each class:
- Subject name
- Day of the week (Monday through Sunday)
- Start time and end time in HH:MM format (24-hour)
- Room number if visible

Return ALL classes you can see in the schedule.`,
      file_urls: [file_url],
      response_json_schema: {
        type: "object",
        properties: {
          classes: {
            type: "array",
            items: {
              type: "object",
              properties: {
                subject: { type: "string" },
                day_of_week: {
                  type: "string",
                  enum: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
                },
                start_time: { type: "string" },
                end_time: { type: "string" },
                room: { type: "string" },
              },
              required: ["subject", "day_of_week", "start_time", "end_time"],
            },
          },
        },
        required: ["classes"],
      },
    });

    const parsed = normalizeLLMResult(rawLLM);

    if (!parsed || !Array.isArray(parsed.classes)) {
      fail("Schedule parsing failed", "AI returned an unexpected format. Try a clearer image (good light, no blur).");
      resetInput();
      return;
    }

    const classes = parsed.classes
      .filter((c) => c?.subject && c?.day_of_week && c?.start_time && c?.end_time)
      .map((cls) => ({
        subject: String(cls.subject).trim(),
        day_of_week: cls.day_of_week,
        start_time: String(cls.start_time).trim(),
        end_time: String(cls.end_time).trim(),
        room: cls.room ? String(cls.room).trim() : "",
        student_email: user.email,
        school_id: user.school_id,
        grade_id: user.grade_id,
        class_id: user.class_id,
      }));

    if (classes.length === 0) {
      fail("No classes found", "Try uploading a sharper schedule image (make sure times/days are readable).");
      resetInput();
      return;
    }

    // Try bulkCreate first; fallback to per-item create if needed
    try {
      await base44.entities.StudentSchedule.bulkCreate(classes);
    } catch (bulkErr) {
      console.warn("bulkCreate failed, falling back to create()", bulkErr);
      await Promise.all(classes.map((row) => base44.entities.StudentSchedule.create(row)));
    }

    // Invalidate broadly so it always refetches regardless of key variations
    await queryClient.invalidateQueries({ queryKey: ["studentSchedule"] });

    toast.success(`Added ${classes.length} classes`);
    setShowUploadModal(false);
    resetInput();
  } catch (error) {
    fail("Upload failed", error?.message || "Unknown error");
    resetInput();
  } finally {
    setUploading(false);
  }
};
