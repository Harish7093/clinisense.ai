import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { imageBase64, question, reportContext } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    // If there's a question, this is a chat request about the report
    if (question && reportContext) {
      console.log("Processing chat question about report");
      
      const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          messages: [
            {
              role: "system",
              content: `You are a medical AI assistant specialized in radiology. You have analyzed an X-ray and generated the following report:

${reportContext}

Answer the user's questions about this report in a clear, professional, and helpful manner. If the question is outside the scope of the report or requires additional imaging/tests, recommend consulting a healthcare professional.`
            },
            {
              role: "user",
              content: question
            }
          ],
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("AI Gateway error:", response.status, errorText);
        throw new Error(`AI Gateway error: ${response.status}`);
      }

      const data = await response.json();
      const answer = data.choices?.[0]?.message?.content || "Unable to process your question.";
      
      return new Response(JSON.stringify({ answer }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Otherwise, analyze the X-ray image
    if (!imageBase64) {
      throw new Error('No image provided');
    }

    console.log("Analyzing X-ray image...");

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-pro",
        messages: [
          {
            role: "system",
            content: `You are an expert radiologist AI assistant. Analyze the provided X-ray image and generate a comprehensive diagnostic report. Structure your response EXACTLY in the following JSON format:

{
  "patientInfo": {
    "studyType": "Type of X-ray study",
    "bodyPart": "Body part examined",
    "view": "View type (AP, PA, Lateral, etc.)",
    "quality": "Image quality assessment"
  },
  "findings": [
    {
      "area": "Anatomical area",
      "observation": "Detailed observation",
      "significance": "normal|abnormal|requires attention"
    }
  ],
  "impression": "Overall diagnostic impression",
  "recommendations": [
    "Recommendation 1",
    "Recommendation 2"
  ],
  "differentialDiagnosis": [
    {
      "condition": "Possible condition",
      "likelihood": "high|medium|low",
      "reasoning": "Brief reasoning"
    }
  ],
  "technicalNotes": "Any technical observations about the image",
  "urgency": "routine|soon|urgent",
  "disclaimer": "This AI-generated report is for educational purposes only and should not replace professional medical diagnosis."
}

IMPORTANT: Return ONLY valid JSON. No markdown, no code blocks, just the JSON object.`
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "Please analyze this X-ray image and provide a comprehensive diagnostic report."
              },
              {
                type: "image_url",
                image_url: {
                  url: imageBase64.startsWith('data:') ? imageBase64 : `data:image/jpeg;base64,${imageBase64}`
                }
              }
            ]
          }
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI Gateway error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }), {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Service credits exhausted. Please try again later." }), {
          status: 402,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      throw new Error(`AI Gateway error: ${response.status}`);
    }

    const data = await response.json();
    let reportContent = data.choices?.[0]?.message?.content || "";
    
    console.log("Raw AI response:", reportContent);

    // Clean up the response - remove any markdown code blocks
    reportContent = reportContent.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

    let report;
    try {
      report = JSON.parse(reportContent);
    } catch (parseError) {
      console.error("Failed to parse JSON response:", parseError);
      // Create a fallback report structure
      report = {
        patientInfo: {
          studyType: "X-ray Analysis",
          bodyPart: "Unknown",
          view: "Unknown",
          quality: "Analyzed"
        },
        findings: [{
          area: "General",
          observation: reportContent,
          significance: "requires attention"
        }],
        impression: "Analysis completed. Please review findings.",
        recommendations: ["Consult with a radiologist for detailed interpretation"],
        differentialDiagnosis: [],
        technicalNotes: "AI analysis performed",
        urgency: "routine",
        disclaimer: "This AI-generated report is for educational purposes only and should not replace professional medical diagnosis."
      };
    }

    return new Response(JSON.stringify({ report }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error("Error in analyze-xray function:", error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : "An unexpected error occurred" 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
