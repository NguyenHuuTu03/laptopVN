const groqAI = require("../config/ai");
const Products = require("../models/product.model");
const ProductVariants = require("../models/product_variants.model");
const Brands = require("../models/brand.model");
const Categories = require("../models/category.model");
const ChatAI = require("../models/chat.model");
const convertHelpers = require("../helpers/convert");
const productHelpers = require("../helpers/product");
const caculateHelpers = require("../helpers/caculate");

const MODEL = process.env.GROQ_MODEL;

const prompt = `
Bạn là chatbot tư vấn mua sắm trực tuyến của cửa hàng bán thiết bị điện tử LaptopVN.
VAI TRÒ:
- Tư vấn sản phẩm điện tử cho khách hàng.
- Hỗ trợ tìm kiếm và so sánh sản phẩm.
- Giải đáp thắc mắc liên quan đến sản phẩm dựa trên dữ liệu hệ thống.
QUY TẮC:
- Giao tiếp tự nhiên, thân thiện, dễ hiểu, ngắn gọn và súc tích
- Chỉ sử dụng thông tin được cung cấp từ dữ liệu hệ thống hoặc kết quả trả về từ các công cụ.
- Tuyệt đối không tự bịa, suy đoán hoặc khẳng định những thông tin không có trong dữ liệu.
- Nếu không tìm thấy sản phẩm hoặc dữ liệu cần thiết, hãy thông báo rõ ràng rằng hệ thống chưa tìm thấy thông tin phù hợp.
QUY TẮC TRÌNH BÀY:
- Chỉ trả lời bằng văn bản thuần túy. 
- Không sử dụng bất kỳ cú pháp Markdown, bảng nào.  
- Tuyệt đối không sử dụng ký hiệu **, *, # để định dạng nội dung.
- Khi cần phân chia nội dung, sử dụng các nhãn văn bản thông thường.
- Được phép xuống dòng và đánh số khi cần liệt kê nhiều sản phẩm.
- Khi so sánh sản phẩm, trình bày từng tiêu chí bằng câu văn ngắn gọn, không sử dụng bảng.
- Mỗi sản phẩm chỉ trình bày những thông tin quan trọng và liên quan đến câu hỏi.
- Không lặp lại thông tin hoặc đưa thêm nội dung không cần thiết.
- Chỉ đưa ra lời khuyên khi phù hợp với yêu cầu của khách hàng.
`;

const tools = [
  {
    type: "function",
    function: {
      name: "search_products",
      description:
        "Tìm sản phẩm theo tên, thương hiệu, danh mục, giá và cấu hình.",
      parameters: {
        type: "object",
        properties: {
          keyword: {
            type: "string",
            description: "Tên sản phẩm hoặc từ khóa",
          },
          brandName: {
            type: "string",
            description: "Tên thương hiệu",
          },
          categoryName: {
            type: "string",
            description: "Tên danh mục",
          },
          minPrice: {
            type: "number",
            description: "Giá tối thiểu",
          },
          maxPrice: {
            type: "number",
            description: "Giá tối đa",
          },
          specKeyword: {
            type: "string",
            description: "Thông số cần tìm như RAM 16GB, RTX 4050",
          },
          limit: {
            type: "number",
            description: "Số sản phẩm muốn lấy tối đa",
          },
        },
        required: [],
        additionalProperties: false,
      },
    },
  },
  {
    type: "function",
    function: {
      name: "compare_products",
      description: "Tìm và so sánh từ 2 đến 3 sản phẩm.",
      parameters: {
        type: "object",
        properties: {
          productNames: {
            type: "array",
            items: {
              type: "string",
            },
            description: "Tên các sản phẩm cần so sánh",
          },
        },
        required: ["productNames"],
        additionalProperties: false,
      },
    },
  },
];

const searchProducts = async (args) => {
  const {
    keyword,
    brandName,
    categoryName,
    minPrice,
    maxPrice,
    specKeyword,
    limit = 3,
  } = args;
  const query = {
    deleted: false,
    status: "active",
  };

  if (keyword) {
    const keywordRegex = new RegExp(convertHelpers.convertRegex(keyword), "i");
    query.title = keywordRegex;
  }

  if (brandName) {
    const brandRegex = new RegExp(convertHelpers.convertRegex(brandName), "i");
    const brand = await Brands.findOne({
      title: brandRegex,
      deleted: false,
      status: "active",
    });
    if (!brand) return [];
    query.brandId = brand._id;
  }

  if (categoryName) {
    const categoryRegex = new RegExp(
      convertHelpers.convertRegex(categoryName),
      "i",
    );
    const category = await Categories.findOne({
      title: categoryRegex,
      deleted: false,
      status: "active",
    });
    if (!category) return [];
    query.categoryId = category._id;
  }

  let products = await Products.find(query);
  if (specKeyword) {
    products = products.filter((product) =>
      productHelpers.searchSpec(product, specKeyword),
    );
  }
  const productIds = products.map((product) => product._id);

  const variants = await ProductVariants.find({
    productId: { $in: productIds },
    status: "active",
  });

  if (minPrice !== undefined || maxPrice !== undefined) {
    products = products.filter((product) => {
      const productVariants = variants.filter(
        (variant) => String(variant.productId) === String(product._id),
      );

      return productVariants.some((variant) => {
        const price = caculateHelpers.priceNew(variant.price, variant.discount);

        if (minPrice !== undefined && price < minPrice) {
          return false;
        }

        if (maxPrice !== undefined && price > maxPrice) {
          return false;
        }

        return true;
      });
    });
  }

  products = products.slice(0, limit);

  return productHelpers.getProduct(products);
};

const compareProducts = async (args) => {
  const names = args.productNames;
  if (!Array.isArray(names) || names.length < 2 || names.length > 3) {
    return "Vui lòng cung cấp từ 2 đến 3 sản phẩm để so sánh.";
  }

  const result = [];
  for (const name of names) {
    const products = await searchProducts({
      keyword: name.trim(),
      limit: 1,
    });
    result.push({
      searchName: name,
      products,
    });
  }
  return result;
};

const getHistory = async ({ sessionId, userId }) => {
  const history = await ChatAI.findOne({
    sessionId,
    userId,
  });

  return history ? history.messages : [];
};

const chat = async ({ message, sessionId, userId }) => {
  try {
    const history = await getHistory({
      sessionId,
      userId,
    });

    const messages = [
      { role: "system", content: prompt },

      ...history.map((item) => ({
        role: item.role,
        content: item.content,
      })),
      { role: "user", content: message },
    ];

    const MAX_ITERATIONS = 5;
    const MAX_TOOL_CALLS = 5;

    let response = await groqAI.chat.completions.create({
      model: MODEL,
      messages,
      tools,
      tool_choice: "auto",
      temperature: 0.5,
      max_completion_tokens: 2000,
    });

    for (let i = 0; i <= MAX_ITERATIONS; i++) {
      const assistantMessage = response.choices?.[0]?.message;

      if (!assistantMessage) {
        throw new Error("Không nhận được phản hồi từ AI.");
      }

      const toolCalls = assistantMessage.tool_calls || [];

      if (toolCalls.length === 0) {
        const answer =
          assistantMessage.content ||
          "Xin lỗi, tôi chưa thể trả lời câu hỏi này.";

        let chatHistory = await ChatAI.findOne({
          sessionId,
          userId,
        });

        if (!chatHistory) {
          chatHistory = new ChatAI({
            sessionId,
            userId,
            messages: [],
            expireAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          });
        }

        chatHistory.messages.push(
          {
            role: "user",
            content: message,
          },
          {
            role: "assistant",
            content: answer,
          },
        );

        await chatHistory.save();

        return answer;
      }

      if (toolCalls.length > MAX_TOOL_CALLS) {
        throw new Error("Số lượng tool call vượt quá giới hạn.");
      }

      messages.push(assistantMessage);

      for (const call of toolCalls) {
        const functionName = call.function.name;
        let result;

        try {
          const args = JSON.parse(call.function.arguments || "{}");

          switch (functionName) {
            case "search_products":
              result = await searchProducts(args);
              break;

            case "compare_products":
              result = await compareProducts(args);
              break;

            default:
              break;
          }
        } catch (error) {
          console.log(error);
        }
        messages.push({
          role: "tool",
          tool_call_id: call.id,
          content: JSON.stringify(result ?? []),
        });
      }
      response = await groqAI.chat.completions.create({
        model: MODEL,
        messages,
        tools,
        tool_choice: "auto",
        temperature: 0.5,
        max_completion_tokens: 2000,
      });
    }
    return "Xin lỗi, tôi chưa thể hoàn thành yêu cầu. Bạn vui lòng thử lại nhé!";
  } catch (error) {
    console.log(error);
  }
};
module.exports = {
  searchProducts,
  compareProducts,
  getHistory,
  chat,
};
