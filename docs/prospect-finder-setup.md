# Panel Pure AI Solar Prospect Finder

## Setup
The prospect finder uses Tavily Search API to discover public web pages for selected Hyderabad business categories and extract contact details and rooftop-solar evidence. The API key is used only on the server.

1. Create a Tavily API key at https://app.tavily.com/
2. In Vercel → Project Settings → Environment Variables, add:
   - `TAVILY_API_KEY` = your Tavily API key
3. Add it to Preview first and redeploy the feature branch.
4. Keep the key private; never add it to browser code or commit it.

## Search and qualification
- Searches each selected category and area separately.
- Aggregates public search snippets and source URLs.
- Extracts phone numbers and email addresses only when present in returned page text.
- Uses keyword evidence for rooftop solar and capacity references.
- Scores leads using presence of solar wording, capacity references, contact details and source-domain diversity.
- Flags exact normalized company-name duplicates against existing CRM leads.
- Imports only user-selected records into Leads.

## Important limitations
This first release is a transparent rule-based research MVP, not an autonomous AI fact-checker. The confidence score is a heuristic, not a probability. Search snippets can be incomplete or stale; a company category is not proof of a solar installation. Source links should be opened and checked before outreach. Contact person extraction is deliberately conservative and may be empty. No private or non-public personal contact information is collected. The tool does not crawl every website in depth or guarantee complete coverage of Hyderabad.

## Suggested next iteration
Add a second-stage page fetcher for official company websites, source-by-source evidence attribution for each field, phone/email validation, fuzzy duplicate matching, and an LLM structured extraction layer with strict citations. Add Google Places discovery as a separate source once its API key and billing are configured.
