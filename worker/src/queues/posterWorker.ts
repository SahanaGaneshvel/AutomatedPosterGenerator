// posterWorker.ts (Node backend)

import axios from "axios";
import { posterQueue } from "./posterQueue";
import { Poster } from "../../backend/src/modules/posters/poster.model";

posterQueue.process("generate", async (job) => {
  const { posterId } = job.data;

  const poster = await Poster.findById(posterId).lean();

  if (!poster) throw new Error("Poster not found");

  const payload = {
    posterId,
    templateId: poster.templateName,
    orientation: poster.orientation ?? "portrait",
    style: poster.style ?? { palette: "gold_accent", typography: "modern_sans" },
    vvip: poster.vvip,
    guests: poster.guests,
    event: poster.event,
    sponsors: poster.sponsors,
    outputs: ["web_png", "print_pdf", "social_instagram", "social_story"],
  };

  const { data } = await axios.post(
    `${process.env.MODEL_SERVICE_URL}/generate-poster`,
    payload,
    { timeout: 1000 * 60 * 5 }
  );

  await Poster.findByIdAndUpdate(posterId, {
    $set: {
      layoutSpec: data.layout,
      generatedUrl: data.poster.compositedUrl,
      exports: data.poster.exports,
      status: "generated",
    },
  });
});

